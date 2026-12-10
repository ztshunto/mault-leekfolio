import { randomUUID } from "node:crypto";
import {
  canManageOrgSettings,
  masterSetInputSchema,
  withOwnedMasterSetCounts,
  type MasterSetDetail,
  type MasterSetErrorCode,
  type MasterSetList,
  type MasterSetResult,
} from "@magic-vault/shared";
import { Hono, type Context } from "hono";
import { authQuery } from "../../db";
import { auditedQuery } from "../../lib/audit/audited-query";
import { MASTER_SET_ERROR_MESSAGES } from "../../lib/constants/master-sets";
import { isFeatureEnabled } from "../../lib/feature-flags";
import {
  createMasterSet,
  deleteMasterSet,
  hydrateMasterSetSlots,
  loadMasterSetOwnedCopies,
  loadMasterSetSummaries,
  readMasterSets,
  updateMasterSet,
} from "../../lib/master-sets";
import {
  isPlatformStaff,
  requireAuth,
  requireOrg,
  type AppEnv,
} from "../../middleware/auth";

function failure(c: Context<AppEnv>, errorCode: MasterSetErrorCode) {
  const result: MasterSetResult<never> = {
    success: false,
    message: MASTER_SET_ERROR_MESSAGES[errorCode],
    errorCode,
  };
  return c.json(result);
}

async function isMasterSetsEnabled(c: Context<AppEnv>): Promise<boolean> {
  return isFeatureEnabled("masterSets", {
    orgId: c.get("orgId"),
    isStaff: await isPlatformStaff(c.get("userId")),
  });
}

async function editRefusal(c: Context<AppEnv>): Promise<MasterSetErrorCode | null> {
  if (!(await isMasterSetsEnabled(c))) return "unavailable";
  return canManageOrgSettings(c.get("orgRole")) ? null : "forbidden";
}

export const masterSetsRouter = new Hono<AppEnv>()
  .get("/", requireAuth, requireOrg, async (c) => {
    if (!(await isMasterSetsEnabled(c))) return failure(c, "unavailable");
    const orgId = c.get("orgId");
    const result: MasterSetResult<MasterSetList> = {
      success: true,
      message: "Loaded.",
      data: {
        sets: await authQuery(c.get("jwtClaims"), (tx) => loadMasterSetSummaries(tx, orgId)),
        canEdit: canManageOrgSettings(c.get("orgRole")),
      },
    };
    return c.json(result);
  })
  .get("/:id", requireAuth, requireOrg, async (c) => {
    if (!(await isMasterSetsEnabled(c))) return failure(c, "unavailable");
    const orgId = c.get("orgId");
    const masterSetId = c.req.param("id");
    const loaded = await authQuery(c.get("jwtClaims"), async (tx) => {
      const masterSet = (await readMasterSets(tx, orgId)).find(
        (candidate) => candidate.id === masterSetId,
      );
      if (!masterSet) return null;
      const ownedCopies = await loadMasterSetOwnedCopies(tx, orgId, masterSet.slots);
      return { ...masterSet, slots: withOwnedMasterSetCounts(masterSet.slots, ownedCopies) };
    });
    if (!loaded) return failure(c, "notFound");
    const result: MasterSetResult<MasterSetDetail> = {
      success: true,
      message: "Loaded.",
      data: {
        id: loaded.id,
        name: loaded.name,
        slots: await hydrateMasterSetSlots(loaded.slots),
        canEdit: canManageOrgSettings(c.get("orgRole")),
      },
    };
    return c.json(result);
  })
  .post("/", requireAuth, requireOrg, async (c) => {
    const refusal = await editRefusal(c);
    if (refusal) return failure(c, refusal);
    const input = masterSetInputSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return failure(c, "invalid");
    const created = await auditedQuery(c, (tx, audit) =>
      createMasterSet(tx, audit, c.get("orgId"), randomUUID(), input.data),
    );
    if (!created) return failure(c, "tooManySets");
    const result: MasterSetResult<{ id: string }> = {
      success: true,
      message: "Saved.",
      data: { id: created.id },
    };
    return c.json(result);
  })
  .put("/:id", requireAuth, requireOrg, async (c) => {
    const refusal = await editRefusal(c);
    if (refusal) return failure(c, refusal);
    const input = masterSetInputSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return failure(c, "invalid");
    const updated = await auditedQuery(c, (tx, audit) =>
      updateMasterSet(tx, audit, c.get("orgId"), c.req.param("id"), input.data),
    );
    if (!updated) return failure(c, "notFound");
    const result: MasterSetResult<{ id: string }> = {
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
      deleteMasterSet(tx, audit, c.get("orgId"), c.req.param("id")),
    );
    if (!isDeleted) return failure(c, "notFound");
    const result: MasterSetResult<never> = { success: true, message: "Deleted." };
    return c.json(result);
  });
