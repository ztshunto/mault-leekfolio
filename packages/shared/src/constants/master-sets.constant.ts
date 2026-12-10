export const MASTER_SETS_MAX = 30;
export const MASTER_SET_SLOTS_MAX = 300;
export const MASTER_SET_NAME_MAX_LENGTH = 80;
export const MASTER_SET_FINISH_MAX_LENGTH = 80;
export const MASTER_SET_ANY_FINISH = "any";
export const MASTER_SET_NONFOIL_FINISH = "nonfoil";
export const MASTER_SET_ERROR_CODES = [
  "forbidden",
  "invalid",
  "unavailable",
  "notFound",
  "tooManySets",
] as const;
