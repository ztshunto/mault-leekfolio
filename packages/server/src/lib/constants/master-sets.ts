import type { MasterSetErrorCode } from "@magic-vault/shared";

export const MASTER_SET_ERROR_MESSAGES: Record<MasterSetErrorCode, string> = {
  forbidden: "Only organization owners and admins can edit master sets.",
  invalid: "Check the master set and try again.",
  unavailable: "Master sets aren't available yet.",
  notFound: "That master set wasn't found.",
  tooManySets: "Your organization has reached its limit of master sets.",
};
