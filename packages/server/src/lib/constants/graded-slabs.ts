import type { GradedSlabErrorCode } from "@magic-vault/shared";

export const GRADED_SLAB_ERROR_MESSAGES: Record<GradedSlabErrorCode, string> = {
  forbidden: "Only organization owners and admins can edit slabs.",
  invalid: "Check the slab and try again.",
  unavailable: "Slabs aren't available yet.",
  notFound: "That slab wasn't found.",
  tooManySlabs: "Your organization has reached its limit of slabs.",
};
