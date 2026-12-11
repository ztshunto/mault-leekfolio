import {
  GRADED_SLABS_MAX,
  storedGradedSlabSchema,
  toGradedSlabInput,
  type GradedSlabInput,
  type StoredGradedSlab,
} from "@magic-vault/shared";
import { eq } from "drizzle-orm";
import type { Transaction } from "../db";
import { orgSettings } from "../db/schema";
import { logActivity } from "./activity-log";
import type { AuditRecorder } from "./interfaces/audit";

export function storedGradedSlabs(stored: unknown): StoredGradedSlab[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((candidate) => {
    const parsed = storedGradedSlabSchema.safeParse(candidate);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function readGradedSlabs(
  tx: Transaction,
  orgId: string,
): Promise<StoredGradedSlab[]> {
  const [row] = await tx
    .select({ gradedSlabs: orgSettings.gradedSlabs })
    .from(orgSettings)
    .where(eq(orgSettings.orgId, orgId))
    .limit(1);
  return storedGradedSlabs(row?.gradedSlabs);
}

async function lockGradedSlabs(tx: Transaction, orgId: string): Promise<StoredGradedSlab[]> {
  await tx.insert(orgSettings).values({ orgId }).onConflictDoNothing({ target: [orgSettings.orgId] });
  const [row] = await tx
    .select({ gradedSlabs: orgSettings.gradedSlabs })
    .from(orgSettings)
    .where(eq(orgSettings.orgId, orgId))
    .for("update");
  return storedGradedSlabs(row?.gradedSlabs);
}

async function writeGradedSlabs(
  tx: Transaction,
  orgId: string,
  gradedSlabs: StoredGradedSlab[],
): Promise<void> {
  await tx
    .update(orgSettings)
    .set({ gradedSlabs, updatedAt: new Date() })
    .where(eq(orgSettings.orgId, orgId));
}

function slabSummary(slab: StoredGradedSlab): string {
  return `${slab.grader} ${slab.grade} ${slab.cardId}`;
}

export async function createGradedSlab(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
  currency: string,
  input: GradedSlabInput,
): Promise<StoredGradedSlab | null> {
  const gradedSlabs = await lockGradedSlabs(tx, orgId);
  if (gradedSlabs.length >= GRADED_SLABS_MAX) return null;
  const created: StoredGradedSlab = { ...toGradedSlabInput(input), id, currency };
  await writeGradedSlabs(tx, orgId, [...gradedSlabs, created]);
  await logActivity(audit, {
    action: "gradedSlab.created",
    summary: slabSummary(created),
    details: { gradedSlab: created },
  });
  return created;
}

export async function updateGradedSlab(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
  currency: string,
  input: GradedSlabInput,
): Promise<StoredGradedSlab | null> {
  const gradedSlabs = await lockGradedSlabs(tx, orgId);
  const previous = gradedSlabs.find((slab) => slab.id === id);
  if (!previous) return null;
  const updated: StoredGradedSlab = { ...toGradedSlabInput(input), id, currency };
  await writeGradedSlabs(
    tx,
    orgId,
    gradedSlabs.map((slab) => (slab.id === id ? updated : slab)),
  );
  await logActivity(audit, {
    action: "gradedSlab.updated",
    summary: slabSummary(updated),
    details: { before: previous, after: updated },
  });
  return updated;
}

export async function deleteGradedSlab(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
): Promise<boolean> {
  const gradedSlabs = await lockGradedSlabs(tx, orgId);
  const deleted = gradedSlabs.find((slab) => slab.id === id);
  if (!deleted) return false;
  await writeGradedSlabs(
    tx,
    orgId,
    gradedSlabs.filter((slab) => slab.id !== id),
  );
  await logActivity(audit, {
    action: "gradedSlab.deleted",
    summary: slabSummary(deleted),
    details: { gradedSlab: deleted },
  });
  return true;
}
