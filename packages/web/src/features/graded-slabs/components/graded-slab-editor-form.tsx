import { DeleteDialog } from "@/components/delete-dialog";
import { SettingsSection, SettingsSections } from "@/components/settings-section";
import { UnsavedChangesGuard } from "@/components/unsaved-changes-guard";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGradedSlabEditor } from "@/features/graded-slabs/api/use-graded-slab-editor";
import { GradedSlabCardSection } from "@/features/graded-slabs/components/graded-slab-card-section";
import { GRADED_SLABS_PATH } from "@/lib/constants/graded-slabs";
import type { GradedSlabEditorFormProps } from "@/lib/interfaces/graded-slabs";
import {
  GRADED_SLAB_CERT_NUMBER_MAX_LENGTH,
  GRADED_SLAB_GRADERS,
  GRADED_SLAB_GRADES,
  formatSlabGrade,
  type GradedSlabGrader,
} from "@magic-vault/shared";
import { IconLoader2, IconTrash } from "@tabler/icons-react";
import { useId, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function GradedSlabEditorForm({ slab, currency }: GradedSlabEditorFormProps) {
  const { t } = useTranslation("graded-slabs");
  const { t: tCommon } = useTranslation("common");
  const graderId = useId();
  const gradeId = useId();
  const certId = useId();
  const priceId = useId();
  const priceHintId = useId();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { form, isSaving, hasUnsavedChanges, submit, remove, discard } =
    useGradedSlabEditor(slab);
  const graderLabel = (grader: GradedSlabGrader) =>
    grader === "other" ? t("graderOther") : grader;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 md:gap-2">
      <SettingsSections>
        <GradedSlabCardSection control={form.control} disabled={isSaving} />
        <SettingsSection heading={t("editor.gradeHeading")}>
          <div className="flex flex-wrap gap-x-1.5 gap-y-2.5">
            <Controller
              control={form.control}
              name="grader"
              render={({ field }) => (
                <Field className="w-40 max-sm:w-full">
                  <FieldLabel htmlFor={graderId}>{t("editor.grader")}</FieldLabel>
                  <Select
                    value={field.value}
                    disabled={isSaving}
                    onValueChange={(next) => field.onChange(next as GradedSlabGrader)}
                  >
                    <SelectTrigger id={graderId} className="w-full">
                      <SelectValue>{graderLabel(field.value)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {GRADED_SLAB_GRADERS.map((grader) => (
                        <SelectItem key={grader} value={grader}>
                          {graderLabel(grader)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="grade"
              render={({ field }) => (
                <Field className="w-28 max-sm:w-full">
                  <FieldLabel htmlFor={gradeId}>{t("editor.grade")}</FieldLabel>
                  <Select
                    value={String(field.value)}
                    disabled={isSaving}
                    onValueChange={(next) => field.onChange(Number(next))}
                  >
                    <SelectTrigger id={gradeId} className="w-full">
                      <SelectValue>{formatSlabGrade(field.value)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {[...GRADED_SLAB_GRADES].reverse().map((grade) => (
                        <SelectItem key={grade} value={String(grade)}>
                          {formatSlabGrade(grade)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
          </div>
          <Field data-invalid={!!form.formState.errors.certNumber}>
            <FieldLabel htmlFor={certId}>{t("editor.certNumber")}</FieldLabel>
            <Input
              id={certId}
              inputMode="numeric"
              autoComplete="off"
              maxLength={GRADED_SLAB_CERT_NUMBER_MAX_LENGTH}
              placeholder={t("editor.certNumberPlaceholder")}
              disabled={isSaving}
              {...form.register("certNumber")}
            />
            <FieldError errors={[form.formState.errors.certNumber]} />
          </Field>
        </SettingsSection>
        <SettingsSection heading={t("editor.valueHeading")}>
          <Controller
            control={form.control}
            name="price"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={priceId}>{t("editor.price", { currency })}</FieldLabel>
                <Input
                  id={priceId}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.01}
                  disabled={isSaving}
                  aria-describedby={priceHintId}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onBlur={field.onBlur}
                  onChange={(event) => {
                    const parsed = event.target.valueAsNumber;
                    field.onChange(Number.isFinite(parsed) ? parsed : null);
                  }}
                />
                <FieldDescription id={priceHintId}>{t("editor.priceHint")}</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </SettingsSection>
      </SettingsSections>
      <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-1.5 border-t bg-background/80 px-4 py-2.5 backdrop-blur-2xl md:-mx-3 md:px-3">
        {slab && (
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => setIsDeleteOpen(true)}
          >
            <IconTrash />
            {t("delete.action")}
          </Button>
        )}
        <span className="flex-1" />
        <Button variant="outline" nativeButton={false} render={<Link to={GRADED_SLABS_PATH} />}>
          {tCommon("actions.cancel")}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <IconLoader2 className="animate-spin motion-reduce:animate-none" />}
          {t("editor.save")}
        </Button>
      </div>
      <UnsavedChangesGuard isDirty={hasUnsavedChanges} onDiscard={discard} />
      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={t("delete.title")}
        description={t("delete.description")}
        onConfirm={() => void remove()}
      />
    </form>
  );
}
