import type { GradedSlab, GradedSlabFormValues } from "@magic-vault/shared";
import type { Control } from "react-hook-form";

export interface GradedSlabEditorFormProps {
  slab: GradedSlab | null;
  currency: string;
}

export interface GradedSlabCardSectionProps {
  control: Control<GradedSlabFormValues>;
  disabled: boolean;
}

export interface GradedSlabTileProps {
  slab: GradedSlab;
  canEdit: boolean;
}
