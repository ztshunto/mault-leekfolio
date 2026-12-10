import { EmptyState } from "@/components/empty-state";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrg } from "@/features/companies/api/use-organization";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { masterSetListQueryOptions } from "@/features/master-sets/api/master-sets";
import { MASTER_SETS_SKELETON_ROWS, masterSetPath } from "@/lib/constants/master-sets";
import { IconListCheck } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function MasterSetList() {
  const { t } = useTranslation("master-sets");
  const { activeOrg } = useOrg();
  const isEnabled = useFeatureFlag("masterSets");
  const { data, isPending, isError, refetch } = useQuery(
    masterSetListQueryOptions(activeOrg?.id, isEnabled),
  );

  if (isError) {
    return <LoadErrorCallout message={t("errors.loadFailed")} onRetry={() => void refetch()} />;
  }

  if (isPending) {
    return (
      <div className="flex flex-col gap-3 md:gap-2">
        {Array.from({ length: MASTER_SETS_SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-18 rounded-card" />
        ))}
      </div>
    );
  }

  if (data.sets.length === 0) {
    return (
      <EmptyState
        icon={IconListCheck}
        title={t("empty.title")}
        description={t(data.canEdit ? "empty.description" : "managersOnly")}
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3 md:gap-2">
      {data.sets.map((masterSet) => (
        <li key={masterSet.id}>
          <Link
            to={masterSetPath(masterSet.id)}
            className="flex flex-col gap-2 rounded-card bg-card p-4 outline-none hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring md:p-3"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-sm font-medium">{masterSet.name}</span>
              <span className="shrink-0 text-xs text-foreground/70 tabular-nums">
                {t("progress", { owned: masterSet.ownedCount, total: masterSet.totalCount })}
              </span>
            </span>
            <Progress decorative value={masterSet.ownedCount} max={masterSet.totalCount} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
