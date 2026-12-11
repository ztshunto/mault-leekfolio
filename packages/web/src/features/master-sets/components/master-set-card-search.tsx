import { CatalogCardSearch } from "@/components/catalog-card-search";
import { Button } from "@/components/ui/button";
import type { MasterSetCardSearchProps } from "@/lib/interfaces/master-sets";
import { lookingForCardSubtitle, masterSetSlotKey } from "@magic-vault/shared";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function MasterSetCardSearch({ slots, disabled, onAdd }: MasterSetCardSearchProps) {
  const { t } = useTranslation("master-sets");
  const addedKeys = new Set(slots.map(masterSetSlotKey));

  return (
    <CatalogCardSearch
      disabled={disabled}
      renderResultsAction={(matches, isStale) => {
        const unaddedSlots = matches
          .flatMap((match) => match.slots)
          .filter((slot) => !addedKeys.has(masterSetSlotKey(slot)));
        if (unaddedSlots.length === 0) return null;
        return (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            disabled={disabled || isStale}
            onClick={() => onAdd(unaddedSlots)}
          >
            <IconPlus />
            {t("search.addAll", { count: unaddedSlots.length })}
          </Button>
        );
      }}
      renderMatchAction={(match) => {
        const [card] = match.slots;
        if (match.slots.every((slot) => addedKeys.has(masterSetSlotKey(slot)))) {
          return (
            <span className="flex shrink-0 items-center gap-1 text-xs text-foreground/70">
              <IconCheck className="size-4" aria-hidden />
              {t("search.added")}
            </span>
          );
        }
        return (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={t("search.addCard", {
              name: card.name,
              printing: lookingForCardSubtitle(card),
            })}
            onClick={() => onAdd(match.slots)}
          >
            <IconPlus />
            {t("search.add")}
          </Button>
        );
      }}
    />
  );
}
