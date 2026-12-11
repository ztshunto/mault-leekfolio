import {
  MASTER_SETS_MAX,
  gradedSlabsAsOwnedCopies,
  lookingForCardKey,
  ownedMasterSetSlotCount,
  storedMasterSetSchema,
  toMasterSetSlotRef,
  withOwnedMasterSetCounts,
  withoutRepeatedMasterSetSlots,
  type MasterSetCardSlot,
  type MasterSetInput,
  type MasterSetOwnedCopies,
  type MasterSetSlotRef,
  type MasterSetSummary,
  type StoredMasterSet,
} from "@magic-vault/shared";
import { eq, sql } from "drizzle-orm";
import type { Transaction } from "../db";
import { orgSettings } from "../db/schema";
import { logActivity } from "./activity-log";
import { readGradedSlabs } from "./graded-slabs";
import type { AuditRecorder } from "./interfaces/audit";
import type { MasterSetOwnedRow } from "./interfaces/master-sets";
import { inventoryCardSql } from "./inventory-sql";
import { hydrateLookingForCards } from "./looking-for-list";
import { textArraySql } from "./sql-arrays";

export function storedMasterSets(stored: unknown): StoredMasterSet[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((candidate) => {
    const parsed = storedMasterSetSchema.safeParse(candidate);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function readMasterSets(tx: Transaction, orgId: string): Promise<StoredMasterSet[]> {
  const [row] = await tx
    .select({ masterSets: orgSettings.masterSets })
    .from(orgSettings)
    .where(eq(orgSettings.orgId, orgId))
    .limit(1);
  return storedMasterSets(row?.masterSets);
}

async function lockMasterSets(tx: Transaction, orgId: string): Promise<StoredMasterSet[]> {
  await tx.insert(orgSettings).values({ orgId }).onConflictDoNothing({ target: [orgSettings.orgId] });
  const [row] = await tx
    .select({ masterSets: orgSettings.masterSets })
    .from(orgSettings)
    .where(eq(orgSettings.orgId, orgId))
    .for("update");
  return storedMasterSets(row?.masterSets);
}

async function writeMasterSets(
  tx: Transaction,
  orgId: string,
  masterSets: StoredMasterSet[],
): Promise<void> {
  await tx
    .update(orgSettings)
    .set({ masterSets, updatedAt: new Date() })
    .where(eq(orgSettings.orgId, orgId));
}

function toStoredMasterSet(id: string, input: MasterSetInput): StoredMasterSet {
  return {
    id,
    name: input.name,
    slots: withoutRepeatedMasterSetSlots(input.slots.map(toMasterSetSlotRef)),
  };
}

export async function createMasterSet(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
  input: MasterSetInput,
): Promise<StoredMasterSet | null> {
  const masterSets = await lockMasterSets(tx, orgId);
  if (masterSets.length >= MASTER_SETS_MAX) return null;
  const created = toStoredMasterSet(id, input);
  await writeMasterSets(tx, orgId, [...masterSets, created]);
  await logActivity(audit, {
    action: "masterSet.created",
    summary: created.name,
    details: { masterSet: created },
  });
  return created;
}

export async function updateMasterSet(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
  input: MasterSetInput,
): Promise<StoredMasterSet | null> {
  const masterSets = await lockMasterSets(tx, orgId);
  const previous = masterSets.find((masterSet) => masterSet.id === id);
  if (!previous) return null;
  const updated = toStoredMasterSet(id, input);
  await writeMasterSets(
    tx,
    orgId,
    masterSets.map((masterSet) => (masterSet.id === id ? updated : masterSet)),
  );
  await logActivity(audit, {
    action: "masterSet.updated",
    summary: updated.name,
    details: { before: previous, after: updated },
  });
  return updated;
}

export async function deleteMasterSet(
  tx: Transaction,
  audit: AuditRecorder,
  orgId: string,
  id: string,
): Promise<boolean> {
  const masterSets = await lockMasterSets(tx, orgId);
  const deleted = masterSets.find((masterSet) => masterSet.id === id);
  if (!deleted) return false;
  await writeMasterSets(
    tx,
    orgId,
    masterSets.filter((masterSet) => masterSet.id !== id),
  );
  await logActivity(audit, {
    action: "masterSet.deleted",
    summary: deleted.name,
    details: { masterSet: deleted },
  });
  return true;
}

export async function loadMasterSetOwnedCopies(
  tx: Transaction,
  orgId: string,
  slots: MasterSetSlotRef[],
): Promise<MasterSetOwnedCopies[]> {
  const cardIds = [...new Set(slots.map((slot) => slot.cardId))];
  if (cardIds.length === 0) return [];
  const result = await tx.execute<MasterSetOwnedRow>(sql`
    SELECT
      g.key AS game_key,
      COALESCE(cc.card_lang, c.lang) AS lang,
      cc.card_id,
      cc.is_foil,
      cc.foil_type,
      count(*)::int AS copies
    FROM collection_cards cc
    JOIN collections c ON c.id = cc.collection_id AND c.is_deleted = false AND c.org_id = ${orgId}
    JOIN games g ON g.id = c.game_id
    WHERE cc.org_id = ${orgId}
      AND cc.card_id = ANY(${textArraySql(cardIds)})
      AND ${inventoryCardSql(sql`cc.intake_lot_id`)}
    GROUP BY 1, 2, 3, 4, 5
  `);
  const slabCopies = gradedSlabsAsOwnedCopies(
    (await readGradedSlabs(tx, orgId)).filter((slab) => cardIds.includes(slab.cardId)),
  );
  const inventoryCopies = result.rows.map((row) => ({
    gameKey: row.game_key,
    lang: row.lang,
    cardId: row.card_id,
    isFoil: row.is_foil,
    foilType: row.foil_type,
    copies: Number(row.copies),
  }));
  return [...inventoryCopies, ...slabCopies];
}

export async function loadMasterSetSummaries(
  tx: Transaction,
  orgId: string,
): Promise<MasterSetSummary[]> {
  const masterSets = await readMasterSets(tx, orgId);
  const ownedCopies = await loadMasterSetOwnedCopies(
    tx,
    orgId,
    masterSets.flatMap((masterSet) => masterSet.slots),
  );
  return masterSets.map((masterSet) => ({
    id: masterSet.id,
    name: masterSet.name,
    totalCount: masterSet.slots.length,
    ownedCount: ownedMasterSetSlotCount(withOwnedMasterSetCounts(masterSet.slots, ownedCopies)),
  }));
}

export async function hydrateMasterSetSlots<Slot extends MasterSetSlotRef>(
  slots: Slot[],
): Promise<(Slot & MasterSetCardSlot)[]> {
  const cards = await hydrateLookingForCards(slots);
  const cardsByKey = new Map(cards.map((card) => [lookingForCardKey(card), card]));
  return slots.map((slot) => ({
    ...(cardsByKey.get(lookingForCardKey(slot)) ?? {
      name: slot.cardId,
      setCode: "",
      setName: "",
      collectorNumber: "",
      imageUrl: null,
    }),
    ...slot,
  }));
}
