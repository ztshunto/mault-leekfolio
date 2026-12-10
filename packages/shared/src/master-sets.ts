import {
  MASTER_SET_ANY_FINISH,
  MASTER_SET_NONFOIL_FINISH,
  MASTER_SET_SLOTS_MAX,
} from "./constants/master-sets.constant";
import type { PlayingCard } from "./interfaces/card.interface";
import type {
  MasterSetCardSlot,
  MasterSetOwnedCopies,
  MasterSetSlotRef,
} from "./interfaces/master-sets.interface";
import { lookingForCardKey, toLookingForCardRef } from "./looking-for-list";
import { toTradeOfferCardOption } from "./trade-offer-card-option";

export function masterSetSlotKey(slot: MasterSetSlotRef): string {
  return `${lookingForCardKey(slot)}|${slot.finish}`;
}

export function toMasterSetSlotRef(slot: MasterSetSlotRef): MasterSetSlotRef {
  return { ...toLookingForCardRef(slot), finish: slot.finish };
}

export function masterSetFinishesOfCard(
  card: Pick<PlayingCard, "foilTypes" | "foilOnlyFoilType">,
): string[] {
  const foilTypes = [...new Set(card.foilTypes ?? [])];
  if (foilTypes.length === 0) return [MASTER_SET_ANY_FINISH];
  return card.foilOnlyFoilType ? foilTypes : [MASTER_SET_NONFOIL_FINISH, ...foilTypes];
}

export function masterSetSlotsOfCard(
  card: PlayingCard,
  gameKey: string,
  lang: string,
): MasterSetCardSlot[] {
  const option = { ...toTradeOfferCardOption(card, gameKey), lang };
  return masterSetFinishesOfCard(card).map((finish) => ({ ...option, finish }));
}

export function withoutRepeatedMasterSetSlots<Slot extends MasterSetSlotRef>(slots: Slot[]): Slot[] {
  const seenKeys = new Set<string>();
  return slots.filter((slot) => {
    const key = masterSetSlotKey(slot);
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  });
}

export function addMasterSetSlots<Slot extends MasterSetSlotRef>(
  slots: Slot[],
  addedSlots: Slot[],
): Slot[] {
  return withoutRepeatedMasterSetSlots([...slots, ...addedSlots]).slice(0, MASTER_SET_SLOTS_MAX);
}

function copyFillsFinish(copy: MasterSetOwnedCopies, finish: string): boolean {
  if (finish === MASTER_SET_ANY_FINISH) return true;
  if (finish === MASTER_SET_NONFOIL_FINISH) return !copy.isFoil;
  return copy.isFoil && copy.foilType === finish;
}

export function withOwnedMasterSetCounts<Slot extends MasterSetSlotRef>(
  slots: Slot[],
  ownedCopies: MasterSetOwnedCopies[],
): (Slot & { ownedCount: number })[] {
  const copiesByCard = new Map<string, MasterSetOwnedCopies[]>();
  for (const copy of ownedCopies) {
    const key = lookingForCardKey(copy);
    copiesByCard.set(key, [...(copiesByCard.get(key) ?? []), copy]);
  }
  return slots.map((slot) => ({
    ...slot,
    ownedCount: (copiesByCard.get(lookingForCardKey(slot)) ?? [])
      .filter((copy) => copyFillsFinish(copy, slot.finish))
      .reduce((total, copy) => total + copy.copies, 0),
  }));
}

export function ownedMasterSetSlotCount(slots: { ownedCount: number }[]): number {
  return slots.filter((slot) => slot.ownedCount > 0).length;
}
