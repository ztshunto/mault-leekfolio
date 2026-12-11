import { randomUUID } from "node:crypto";
import {
  PRICE_SOURCE_FIELDS,
  canManageOrgSettings,
  gradedSlabInputSchema,
  type GradedSlabErrorCode,
  type GradedSlabList,
  type GradedSlabResult,
} from "@magic-vault/shared";
import { Hono, type Context } from "hono";
import { authQuery } from "../../db";
import { auditedQuery } from "../../lib/audit/audited-query";
import { GRADED_SLAB_ERROR_MESSAGES } from "../../lib/constants/graded-slabs";
import { isFeatureEnabled } from "../../lib/feature-flags";
import {
  createGradedSlab,
  deleteGradedSlab,
  readGradedSlabs,
  updateGradedSlab,
} from "../../lib/graded-slabs";
import { hydrateMasterSetSlots } from "../../lib/master-sets";
import { loadOrgPricing } from "../../lib/price-source";
import {
  isPlatformStaff,
  requireAuth,
  requireOrg,
  type AppEnv,
} from "../../middleware/auth";

function failure(c: Context<AppEnv>, errorCode: GradedSlabErrorCode) {
  const result: GradedSlabResult<never> = {
    success: false,
    message: GRADED_SLAB_ERROR_MESSAGES[errorCode],
    errorCode,
  };
  return c.json(result);
}

async function isGradedSlabsEnabled(c: Context<AppEnv>): Promise<boolean> {
  return isFeatureEnabled("gradedSlabs", {
    orgId: c.get("orgId"),
    isStaff: await isPlatformStaff(c.get("userId")),
  });
}

async function editRefusal(c: Context<AppEnv>): Promise<GradedSlabErrorCode | null> {
  if (!(await isGradedSlabsEnabled(c))) return "unavailable";
  return canManageOrgSettings(c.get("orgRole")) ? null : "forbidden";
}

async function orgCurrency(c: Context<AppEnv>): Promise<string> {
  const pricing = await authQuery(c.get("jwtClaims"), (tx) => loadOrgPricing(tx, c.get("orgId")));
  return PRICE_SOURCE_FIELDS[pricing.source].currency;
}

export const gradedSlabsRouter = new Hono<AppEnv>()
  .get("/", requireAuth, requireOrg, async (c) => {
    if (!(await isGradedSlabsEnabled(c))) return failure(c, "unavailable");
    const orgId = c.get("orgId");
    const slabs = await authQuery(c.get("jwtClaims"), (tx) => readGradedSlabs(tx, orgId));
    const result: GradedSlabResult<GradedSlabList> = {
      success: true,
      message: "Loaded.",
      data: {
        slabs: await hydrateMasterSetSlots(slabs),
        currency: await orgCurrency(c),
        canEdit: canManageOrgSettings(c.get("orgRole")),
      },
    };
    return c.json(result);
  })
  .post("/", requireAuth, requireOrg, async (c) => {
    const refusal = await editRefusal(c);
    if (refusal) return failure(c, refusal);
    const input = gradedSlabInputSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return failure(c, "invalid");
    const currency = await orgCurrency(c);
    const created = await auditedQuery(c, (tx, audit) =>
      createGradedSlab(tx, audit, c.get("orgId"), randomUUID(), currency, input.data),
    );
    if (!created) return failure(c, "tooManySlabs");
    const result: GradedSlabResult<{ id: string }> = {
      success: true,
      message: "Saved.",
      data: { id: created.id },
    };
    return c.json(result);
  })
  .put("/:id", requireAuth, requireOrg, async (c) => {
    const refusal = await editRefusal(c);
    if (refusal) return failure(c, refusal);
    const input = gradedSlabInputSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return failure(c, "invalid");
    const currency = await orgCurrency(c);
    const updated = await auditedQuery(c, (tx, audit) =>
      updateGradedSlab(tx, audit, c.get("orgId"), c.req.param("id"), currency, input.data),
    );
    if (!updated) return failure(c, "notFound");
    const result: GradedSlabResult<{ id: string }> = {
      success: true,
      message: "Saved.",
      data: { id: updated.id },
    };
    return c.json(result);
  })
  .delete("/:id", requireAuth, requireOrg, async (c) => {
    const refusal = await editRefusal(c);
    if (refusal) return failure(c, refusal);
    const isDeleted = await auditedQuery(c, (tx, audit) =>
      deleteGradedSlab(tx, audit, c.get("orgId"), c.req.param("id")),
    );
    if (!isDeleted) return failure(c, "notFound");
    const result: GradedSlabResult<never> = { success: true, message: "Deleted." };
    return c.json(result);
  });
