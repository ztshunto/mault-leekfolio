import type {
  GRADED_SLAB_ERROR_CODES,
  GRADED_SLAB_GRADERS,
} from "../constants/graded-slabs.constant";
import type { MasterSetCardSlot, MasterSetSlotRef } from "./master-sets.interface";
import type { Result } from "./result.interface";

export type GradedSlabGrader = (typeof GRADED_SLAB_GRADERS)[number];

export interface GradedSlabInput extends MasterSetSlotRef {
  grader: GradedSlabGrader;
  grade: number;
  certNumber: string;
  price: number | null;
}

export interface StoredGradedSlab extends GradedSlabInput {
  id: string;
  currency: string;
}

export type GradedSlab = StoredGradedSlab & MasterSetCardSlot;

export interface GradedSlabList {
  slabs: GradedSlab[];
  currency: string;
  canEdit: boolean;
}

export interface GradedSlabFormValues {
  card: MasterSetCardSlot | null;
  grader: GradedSlabGrader;
  grade: number;
  certNumber: string;
  price: number | null;
}

export type GradedSlabErrorCode = (typeof GRADED_SLAB_ERROR_CODES)[number];

export type GradedSlabResult<T> = Result<T> & { errorCode?: GradedSlabErrorCode };
