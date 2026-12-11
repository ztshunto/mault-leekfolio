import {
  MASTER_SET_ANY_FINISH,
  MASTER_SET_NONFOIL_FINISH,
} from "./constants/master-sets.constant";
import type { GradedSlabInput, StoredGradedSlab } from "./interfaces/graded-slabs.interface";
import type { MasterSetOwnedCopies } from "./interfaces/master-sets.interface";
import { toMasterSetSlotRef } from "./master-sets";

export function formatSlabGrade(grade: number): string {
  return Number.isInteger(grade) ? String(grade) : grade.toFixed(1);
}

export function gradedSlabsTotalPrice(
  slabs: Pick<StoredGradedSlab, "price" | "currency">[],
  currency: string,
): number {
  return slabs.reduce(
    (total, slab) => (slab.currency === currency && slab.price !== null ? total + slab.price : total),
    0,
  );
}

export function toGradedSlabInput(slab: GradedSlabInput): GradedSlabInput {
  return {
    ...toMasterSetSlotRef(slab),
    grader: slab.grader,
    grade: slab.grade,
    certNumber: slab.certNumber.trim(),
    price: slab.price,
  };
}

export function gradedSlabsAsOwnedCopies(
  slabs: Pick<StoredGradedSlab, "gameKey" | "lang" | "cardId" | "finish">[],
): MasterSetOwnedCopies[] {
  return slabs.map((slab) => {
    const isFoil = slab.finish !== MASTER_SET_NONFOIL_FINISH && slab.finish !== MASTER_SET_ANY_FINISH;
    return {
      gameKey: slab.gameKey,
      lang: slab.lang,
      cardId: slab.cardId,
      isFoil,
      foilType: isFoil ? slab.finish : null,
      copies: 1,
    };
  });
}
