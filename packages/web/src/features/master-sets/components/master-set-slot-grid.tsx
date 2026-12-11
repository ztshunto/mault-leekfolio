import { CardImage } from "@/components/card-image";
import { useFinishLabel } from "@/features/master-sets/api/use-finish-label";
import { MASTER_SET_GRID_CLASS } from "@/lib/constants/master-sets";
import type { MasterSetSlotGridProps } from "@/lib/interfaces/master-sets";
import { cn } from "@/lib/utils";
import { lookingForCardSubtitle, masterSetSlotKey } from "@magic-vault/shared";
import { IconCheck } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function MasterSetSlotGrid({ slots, label }: MasterSetSlotGridProps) {
  const { t } = useTranslation("master-sets");
  const finishLabel = useFinishLabel();

  return (
    <ul aria-label={label} className={MASTER_SET_GRID_CLASS}>
      {slots.map((slot) => {
        const isOwned = slot.ownedCount > 0;
        return (
          <li key={masterSetSlotKey(slot)} className="flex min-w-0 flex-col gap-1">
            <span
              className={cn(
                "block aspect-[2.5/3.5] overflow-hidden rounded-lg",
                !isOwned && "opacity-40 grayscale",
              )}
            >
              <CardImage src={slot.imageUrl ?? undefined} alt="" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-semibold">{slot.name}</span>
              <span className="truncate text-2xs text-foreground/70">
                {lookingForCardSubtitle(slot)}
              </span>
              <span className="truncate text-2xs text-foreground/70">
                {finishLabel(slot.finish)}
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 text-2xs font-medium",
                  isOwned ? "text-success-foreground" : "text-foreground/70",
                )}
              >
                {isOwned && <IconCheck className="size-3" aria-hidden />}
                {isOwned ? t("slot.owned", { count: slot.ownedCount }) : t("slot.missing")}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
