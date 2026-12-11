import { SettingsSection, SettingsSections } from "@/components/settings-section";
import { UnsavedChangesGuard } from "@/components/unsaved-changes-guard";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useMasterSetEditor } from "@/features/master-sets/api/use-master-set-editor";
import { MasterSetSlotsSection } from "@/features/master-sets/components/master-set-slots-section";
import { MASTER_SETS_PATH, masterSetPath } from "@/lib/constants/master-sets";
import type { MasterSetEditorFormProps } from "@/lib/interfaces/master-sets";
import { IconLoader2 } from "@tabler/icons-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function MasterSetEditorForm({ masterSet }: MasterSetEditorFormProps) {
  const { t } = useTranslation("master-sets");
  const { t: tCommon } = useTranslation("common");
  const nameId = useId();
  const { form, isSaving, hasUnsavedChanges, submit, discard } = useMasterSetEditor(masterSet);
  const nameError = form.formState.errors.name;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 md:gap-2">
      <SettingsSections>
        <SettingsSection heading={t("editor.detailsHeading")}>
          <Field data-invalid={!!nameError}>
            <FieldLabel htmlFor={nameId}>{t("editor.name")}</FieldLabel>
            <Input
              id={nameId}
              placeholder={t("editor.namePlaceholder")}
              disabled={isSaving}
              {...form.register("name")}
            />
            <FieldError errors={[nameError]} />
          </Field>
        </SettingsSection>
        <MasterSetSlotsSection control={form.control} disabled={isSaving} />
      </SettingsSections>
      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-1.5 border-t bg-background/80 px-4 py-2.5 backdrop-blur-2xl md:-mx-3 md:px-3">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to={masterSet ? masterSetPath(masterSet.id) : MASTER_SETS_PATH} />}
        >
          {tCommon("actions.cancel")}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <IconLoader2 className="animate-spin motion-reduce:animate-none" />}
          {t("editor.save")}
        </Button>
      </div>
      <UnsavedChangesGuard isDirty={hasUnsavedChanges} onDiscard={discard} />
    </form>
  );
}
