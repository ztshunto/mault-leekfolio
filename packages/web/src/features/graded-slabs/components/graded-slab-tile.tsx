import { CardImage } from "@/components/card-image";
import { useFinishLabel } from "@/hooks/use-finish-label";
import { gradedSlabEditPath } from "@/lib/constants/graded-slabs";
import type { GradedSlabTileProps } from "@/lib/interfaces/graded-slabs";
import {
  MISSING_PRICE_TEXT,
  formatPriceInCurrency,
  formatSlabGrade,
  lookingForCardSubtitle,
} from "@magic-vault/shared";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function GradedSlabTile({ slab, canEdit }: GradedSlabTileProps) {
  const { t } = useTranslation("graded-slabs");
  const finishLabel = useFinishLabel();
  const grade = t("gradeLabel", {
    grader: slab.grader === "other" ? t("graderOther") : slab.grader,
    grade: formatSlabGrade(slab.grade),
  });
  const content = (
    <>
      <span className="relative block aspect-[2.5/3.5] overflow-hidden rounded-lg">
        <CardImage src={slab.imageUrl ?? undefined} alt="" />
        <span className="absolute top-1 left-1 rounded-sm bg-background/90 px-1.5 py-0.5 text-2xs font-semibold tabular-nums">
          {grade}
        </span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-semibold">{slab.name}</span>
        <span className="truncate text-2xs text-foreground/70">{lookingForCardSubtitle(slab)}</span>
        <span className="truncate text-2xs text-foreground/70">{finishLabel(slab.finish)}</span>
        {slab.certNumber && (
          <span className="truncate text-2xs text-foreground/70">
            {t("cert", { certNumber: slab.certNumber })}
          </span>
        )}
        <span className="text-xs font-medium tabular-nums">
          {slab.price === null
            ? MISSING_PRICE_TEXT
            : formatPriceInCurrency(slab.price, slab.currency)}
        </span>
      </span>
    </>
  );

  if (!canEdit) return <div className="flex min-w-0 flex-col gap-1">{content}</div>;
  return (
    <Link
      to={gradedSlabEditPath(slab.id)}
      aria-label={t("editSlab", { name: slab.name, grade })}
      className="flex min-w-0 flex-col gap-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </Link>
  );
}
