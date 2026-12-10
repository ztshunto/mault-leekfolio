import type { MASTER_SET_ERROR_CODES } from "../constants/master-sets.constant";
import type { LookingForCard, LookingForCardRef } from "./looking-for-list.interface";
import type { Result } from "./result.interface";

export interface MasterSetSlotRef extends LookingForCardRef {
  finish: string;
}

export interface MasterSetCardSlot extends LookingForCard {
  finish: string;
}

export interface MasterSetSlot extends MasterSetCardSlot {
  ownedCount: number;
}

export interface MasterSetOwnedCopies extends LookingForCardRef {
  isFoil: boolean;
  foilType: string | null;
  copies: number;
}

export interface MasterSetInput {
  name: string;
  slots: MasterSetSlotRef[];
}

export interface StoredMasterSet extends MasterSetInput {
  id: string;
}

export interface MasterSetFormValues {
  name: string;
  slots: MasterSetCardSlot[];
}

export interface MasterSetSummary {
  id: string;
  name: string;
  totalCount: number;
  ownedCount: number;
}

export interface MasterSetList {
  sets: MasterSetSummary[];
  canEdit: boolean;
}

export interface MasterSetDetail {
  id: string;
  name: string;
  slots: MasterSetSlot[];
  canEdit: boolean;
}

export type MasterSetErrorCode = (typeof MASTER_SET_ERROR_CODES)[number];

export type MasterSetResult<T> = Result<T> & { errorCode?: MasterSetErrorCode };
