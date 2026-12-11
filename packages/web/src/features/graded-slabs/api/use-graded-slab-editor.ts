import { useOrg } from "@/features/companies/api/use-organization";
import {
  deleteGradedSlab,
  gradedSlabKeys,
  saveGradedSlab,
} from "@/features/graded-slabs/api/graded-slabs";
import { DISCARD_RESET_OPTIONS } from "@/lib/constants/forms";
import {
  GRADED_SLABS_PATH,
  GRADED_SLAB_DEFAULT_GRADE,
  GRADED_SLAB_DEFAULT_GRADER,
} from "@/lib/constants/graded-slabs";
import { toast } from "@/lib/toast";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  gradedSlabFormSchema,
  type GradedSlab,
  type GradedSlabFormValues,
} from "@magic-vault/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export function useGradedSlabEditor(slab: GradedSlab | null) {
  const { t } = useTranslation("graded-slabs");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrg();
  const [hasLeft, setHasLeft] = useState(false);
  const savedValues = useMemo<GradedSlabFormValues>(
    () =>
      slab
        ? {
            card: {
              gameKey: slab.gameKey,
              lang: slab.lang,
              cardId: slab.cardId,
              finish: slab.finish,
              name: slab.name,
              setCode: slab.setCode,
              setName: slab.setName,
              collectorNumber: slab.collectorNumber,
              imageUrl: slab.imageUrl,
            },
            grader: slab.grader,
            grade: slab.grade,
            certNumber: slab.certNumber,
            price: slab.price,
          }
        : {
            card: null,
            grader: GRADED_SLAB_DEFAULT_GRADER,
            grade: GRADED_SLAB_DEFAULT_GRADE,
            certNumber: "",
            price: null,
          },
    [slab],
  );
  const form = useForm<GradedSlabFormValues>({
    resolver: zodResolver(gradedSlabFormSchema),
    values: savedValues,
    resetOptions: { keepDirtyValues: true },
  });

  useEffect(() => {
    if (hasLeft) navigate(GRADED_SLABS_PATH, { replace: true });
  }, [hasLeft, navigate]);

  const leaveAfter = async (successMessage: string) => {
    await queryClient.invalidateQueries({ queryKey: gradedSlabKeys.list(activeOrg?.id) });
    toast.success(successMessage);
    setHasLeft(true);
  };

  const save = async (values: GradedSlabFormValues) => {
    try {
      const result = await saveGradedSlab(slab?.id, values);
      if (!result.success) {
        toast.error(t(`errors.${result.errorCode ?? "saveFailed"}`));
        return;
      }
      await leaveAfter(t("saved"));
    } catch {
      toast.error(t("errors.saveFailed"));
    }
  };

  const remove = async () => {
    if (!slab) return;
    try {
      const result = await deleteGradedSlab(slab.id);
      if (!result.success) {
        toast.error(t(`errors.${result.errorCode ?? "deleteFailed"}`));
        return;
      }
      await leaveAfter(t("deleted"));
    } catch {
      toast.error(t("errors.deleteFailed"));
    }
  };

  return {
    form,
    isSaving: form.formState.isSubmitting,
    hasUnsavedChanges: form.formState.isDirty && !hasLeft,
    submit: form.handleSubmit(save),
    remove,
    discard: () => form.reset(savedValues, DISCARD_RESET_OPTIONS),
  };
}
