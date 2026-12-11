import type { MASTER_SET_SLOT_FILTERS } from "@/lib/constants/master-sets";
import type {
  MasterSetCardSlot,
  MasterSetDetail,
  MasterSetFormValues,
  MasterSetSlot,
} from "@magic-vault/shared";
import type { Control } from "react-hook-form";

export type MasterSetSlotFilter = (typeof MASTER_SET_SLOT_FILTERS)[number];

export interface MasterSetDetailViewProps {
  masterSet: MasterSetDetail;
}

export interface MasterSetSlotGridProps {
  slots: MasterSetSlot[];
  label: string;
}

export interface MasterSetEditorFormProps {
  masterSet: MasterSetDetail | null;
}

export interface MasterSetSlotsSectionProps {
  control: Control<MasterSetFormValues>;
  disabled: boolean;
}

export interface MasterSetCardSearchProps {
  slots: MasterSetCardSlot[];
  disabled: boolean;
  onAdd: (slots: MasterSetCardSlot[]) => void;
}
