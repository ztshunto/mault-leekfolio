import { CardImage } from "@/components/card-image";
import { CatalogCardSearch } from "@/components/catalog-card-search";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useFinishLabel } from "@/hooks/use-finish-label";
import type { GradedSlabCardSectionProps } from "@/lib/interfaces/graded-slabs";
import { lookingForCardSubtitle, masterSetSlotKey } from "@magic-vault/shared";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function GradedSlabCardSection({ control, disabled }: GradedSlabCardSectionProps) {
  const { t } = useTranslation("graded-slabs");
  const finishLabel = useFinishLabel();

  return (
    <Controller
      control={control}
      name="card"
      render={({ field, fieldState }) => (
        <SettingsSection heading={t("editor.cardHeading")} description={t("editor.cardDescription")}>
          {field.value ? (
            <div className="flex items-center gap-2.5">
              <span className="aspect-[2.5/3.5] w-12 shrink-0 overflow-hidden rounded-sm">
                <CardImage src={field.value.imageUrl ?? undefined} alt="" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-control font-medium">{field.value.name}</span>
                <span className="truncate text-xs text-foreground/70">
                  {lookingForCardSubtitle(field.value)}
                </span>
                <span className="truncate text-xs text-foreground/70">
                  {finishLabel(field.value.finish)}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => field.onChange(null)}
              >
                {t("editor.changeCard")}
              </Button>
            </div>
          ) : (
            <CatalogCardSearch
              disabled={disabled}
              renderMatchAction={(match) => (
                <div className="flex flex-wrap gap-1.5">
                  {match.slots.map((slot) => (
                    <Button
                      key={masterSetSlotKey(slot)}
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      aria-label={t("editor.chooseCard", {
                        name: slot.name,
                        printing: lookingForCardSubtitle(slot),
                        finish: finishLabel(slot.finish),
                      })}
                      onClick={() => field.onChange(slot)}
                    >
                      {finishLabel(slot.finish)}
                    </Button>
                  ))}
                </div>
              )}
            />
          )}
          <FieldError errors={[fieldState.error]} />
        </SettingsSection>
      )}
    />
  );
}
