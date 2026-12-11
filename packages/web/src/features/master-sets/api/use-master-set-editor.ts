import { useOrg } from "@/features/companies/api/use-organization";
import { masterSetKeys, saveMasterSet } from "@/features/master-sets/api/master-sets";
import { DISCARD_RESET_OPTIONS } from "@/lib/constants/forms";
import { masterSetPath } from "@/lib/constants/master-sets";
import { toast } from "@/lib/toast";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  masterSetFormSchema,
  type MasterSetDetail,
  type MasterSetFormValues,
} from "@magic-vault/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export function useMasterSetEditor(masterSet: MasterSetDetail | null) {
  const { t } = useTranslation("master-sets");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrg();
  const orgId = activeOrg?.id;
  const [leavePath, setLeavePath] = useState<string | null>(null);
  const savedValues = useMemo<MasterSetFormValues>(
    () => ({ name: masterSet?.name ?? "", slots: masterSet?.slots ?? [] }),
    [masterSet],
  );
  const form = useForm<MasterSetFormValues>({
    resolver: zodResolver(masterSetFormSchema),
    values: savedValues,
    resetOptions: { keepDirtyValues: true },
  });

  useEffect(() => {
    if (leavePath) navigate(leavePath, { replace: true });
  }, [leavePath, navigate]);

  const save = async (values: MasterSetFormValues) => {
    try {
      const result = await saveMasterSet(masterSet?.id, values);
      if (!result.success || !result.data) {
        toast.error(t(`errors.${result.errorCode ?? "saveFailed"}`));
        return;
      }
      await queryClient.invalidateQueries({ queryKey: masterSetKeys.all(orgId) });
      toast.success(t("saved"));
      setLeavePath(masterSetPath(result.data.id));
    } catch {
      toast.error(t("errors.saveFailed"));
    }
  };

  return {
    form,
    isSaving: form.formState.isSubmitting,
    hasUnsavedChanges: form.formState.isDirty && !leavePath,
    submit: form.handleSubmit(save),
    discard: () => form.reset(savedValues, DISCARD_RESET_OPTIONS),
  };
}
