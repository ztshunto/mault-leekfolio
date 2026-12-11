export const GRADED_SLABS_MAX = 1000;
export const GRADED_SLAB_GRADERS = ["PSA", "BGS", "CGC", "SGC", "TAG", "ACE", "other"] as const;
export const GRADED_SLAB_GRADES = Array.from({ length: 19 }, (_, index) => 1 + index * 0.5);
export const GRADED_SLAB_CERT_NUMBER_MAX_LENGTH = 40;
export const GRADED_SLAB_PRICE_MAX = 10_000_000;
export const GRADED_SLAB_ERROR_CODES = [
  "forbidden",
  "invalid",
  "unavailable",
  "notFound",
  "tooManySlabs",
] as const;
