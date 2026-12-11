import { EmptyState } from "@/components/empty-state";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { Skeleton } from "@/components/ui/skeleton";
import { useGradedSlabList } from "@/features/graded-slabs/api/use-graded-slab-list";
import { GradedSlabTile } from "@/features/graded-slabs/components/graded-slab-tile";
import {
  GRADED_SLABS_SKELETON_TILES,
  GRADED_SLAB_GRID_CLASS,
} from "@/lib/constants/graded-slabs";
import { formatPriceInCurrency, gradedSlabsTotalPrice } from "@magic-vault/shared";
import { IconCertificate } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function GradedSlabList() {
  const { t } = useTranslation("graded-slabs");
  const { data, isPending, isError, refetch } = useGradedSlabList();

  if (isError) {
    return <LoadErrorCallout message={t("errors.loadFailed")} onRetry={() => void refetch()} />;
  }

  if (isPending) {
    return (
      <div className={GRADED_SLAB_GRID_CLASS}>
        {Array.from({ length: GRADED_SLABS_SKELETON_TILES }, (_, index) => (
          <Skeleton key={index} className="aspect-[2.5/3.5] rounded-lg" />
        ))}
      </div>
    );
  }

  if (data.slabs.length === 0) {
    return (
      <EmptyState
        icon={IconCertificate}
        title={t("empty.title")}
        description={t(data.canEdit ? "empty.description" : "managersOnly")}
      />
    );
  }

  const otherCurrencyCount = data.slabs.filter(
    (slab) => slab.currency !== data.currency && slab.price !== null,
  ).length;

  return (
    <div className="flex flex-col gap-3 md:gap-2">
      <p className="text-sm tabular-nums">
        {t("summary", {
          count: data.slabs.length,
          total: formatPriceInCurrency(gradedSlabsTotalPrice(data.slabs, data.currency), data.currency),
        })}
        {otherCurrencyCount > 0 && (
          <span className="text-foreground/70">
            {" "}
            {t("otherCurrency", { count: otherCurrencyCount })}
          </span>
        )}
      </p>
      <ul aria-label={t("title")} className={GRADED_SLAB_GRID_CLASS}>
        {data.slabs.map((slab) => (
          <li key={slab.id} className="min-w-0">
            <GradedSlabTile slab={slab} canEdit={data.canEdit} />
          </li>
        ))}
      </ul>
    </div>
  );
}
