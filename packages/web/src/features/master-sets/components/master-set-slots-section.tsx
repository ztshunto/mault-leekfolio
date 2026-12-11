import { CardImage } from "@/components/card-image";
import { EmptyState } from "@/components/empty-state";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useFinishLabel } from "@/features/master-sets/api/use-finish-label";
import { MasterSetCardSearch } from "@/features/master-sets/components/master-set-card-search";
import type { MasterSetSlotsSectionProps } from "@/lib/interfaces/master-sets";
import {
  MASTER_SET_SLOTS_MAX,
  addMasterSetSlots,
  lookingForCardSubtitle,
  masterSetSlotKey,
} from "@magic-vault/shared";
import { IconCards, IconX } from "@tabler/icons-react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function MasterSetSlotsSection({ control, disabled }: MasterSetSlotsSectionProps) {
  const { t } = useTranslation("master-sets");
  const finishLabel = useFinishLabel();

  return (
    <Controller
      control={control}
      name="slots"
      render={({ field, fieldState }) => (
        <SettingsSection
          heading={t("editor.cardsHeading")}
          description={t("editor.cardsDescription", {
            current: field.value.length,
            max: MASTER_SET_SLOTS_MAX,
          })}
        >
          <MasterSetCardSearch
            slots={field.value}
            disabled={disabled || field.value.length >= MASTER_SET_SLOTS_MAX}
            onAdd={(added) => field.onChange(addMasterSetSlots(field.value, added))}
          />
          <FieldError errors={[fieldState.error]} />
          {field.value.length === 0 ? (
            <EmptyState size="compact" icon={IconCards} title={t("editor.empty")} />
          ) : (
            <ul aria-label={t("editor.cardsHeading")} className="flex flex-col divide-y divide-border">
              {field.value.map((slot) => {
                const slotKey = masterSetSlotKey(slot);
                const finish = finishLabel(slot.finish);
                return (
                  <li key={slotKey} className="flex items-center gap-2.5 py-2">
                    <span className="aspect-[2.5/3.5] w-10 shrink-0 overflow-hidden rounded-sm">
                      <CardImage src={slot.imageUrl ?? undefined} alt="" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-control font-medium">{slot.name}</span>
                      <span className="truncate text-xs text-foreground/70">
                        {lookingForCardSubtitle(slot)}
                      </span>
                      <span className="truncate text-xs text-foreground/70">{finish}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={disabled}
                      aria-label={t("editor.removeCard", {
                        name: slot.name,
                        printing: lookingForCardSubtitle(slot),
                        finish,
                      })}
                      onClick={() =>
                        field.onChange(
                          field.value.filter((candidate) => masterSetSlotKey(candidate) !== slotKey),
                        )
                      }
                    >
                      <IconX />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </SettingsSection>
      )}
    />
  );
}
