import { EmptyState } from "@/components/empty-state";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { Skeleton } from "@/components/ui/skeleton";
import { useBilling } from "@/features/billing/api/use-billing";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { useMasterSet } from "@/features/master-sets/api/use-master-set";
import { MasterSetDetailView } from "@/features/master-sets/components/master-set-detail-view";
import { MasterSetPage } from "@/features/master-sets/components/master-set-page";
import {
  MASTER_SETS_PATH,
  MASTER_SET_GRID_CLASS,
  MASTER_SET_SKELETON_SLOTS,
} from "@/lib/constants/master-sets";
import { LIBRARY_PATH } from "@/lib/constants/nav";
import { IconListCheck } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { Navigate, useParams } from "react-router-dom";

export default function MasterSetRoutePage() {
  const { t } = useTranslation("master-sets");
  const { masterSetId } = useParams();
  const { billing } = useBilling();
  const isEnabled = useFeatureFlag("masterSets");
  const masterSetQuery = useMasterSet(masterSetId);

  if (billing && !isEnabled) return <Navigate to={LIBRARY_PATH} replace />;
  if (masterSetQuery.data) {
    return <MasterSetDetailView key={masterSetQuery.data.id} masterSet={masterSetQuery.data} />;
  }

  return (
    <MasterSetPage title={t("title")} backTo={MASTER_SETS_PATH}>
      {masterSetQuery.isError ? (
        <LoadErrorCallout
          message={t("errors.loadFailed")}
          onRetry={() => void masterSetQuery.refetch()}
        />
      ) : masterSetQuery.isPending ? (
        <div className={MASTER_SET_GRID_CLASS}>
          {Array.from({ length: MASTER_SET_SKELETON_SLOTS }, (_, index) => (
            <Skeleton key={index} className="aspect-[2.5/3.5] rounded-lg" />
          ))}
        </div>
      ) : (
        <EmptyState icon={IconListCheck} title={t("errors.notFound")} />
      )}
    </MasterSetPage>
  );
}
