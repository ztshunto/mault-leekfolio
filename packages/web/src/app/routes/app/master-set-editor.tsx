import { Callout } from "@/components/callout";
import { EmptyState } from "@/components/empty-state";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { SettingsSectionsSkeleton } from "@/components/settings-section-skeleton";
import { useBilling } from "@/features/billing/api/use-billing";
import { useOrg } from "@/features/companies/api/use-organization";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { masterSetListQueryOptions } from "@/features/master-sets/api/master-sets";
import { useMasterSet } from "@/features/master-sets/api/use-master-set";
import { MasterSetEditorForm } from "@/features/master-sets/components/master-set-editor-form";
import { MasterSetPage } from "@/features/master-sets/components/master-set-page";
import {
  MASTER_SETS_PATH,
  MASTER_SET_EDITOR_SKELETON_SECTIONS,
  masterSetPath,
} from "@/lib/constants/master-sets";
import { LIBRARY_PATH } from "@/lib/constants/nav";
import { IconListCheck } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navigate, useParams } from "react-router-dom";

export default function MasterSetEditorRoutePage() {
  const { t } = useTranslation("master-sets");
  const { masterSetId } = useParams();
  const { activeOrg } = useOrg();
  const { billing } = useBilling();
  const isEnabled = useFeatureFlag("masterSets");
  const listQuery = useQuery(masterSetListQueryOptions(activeOrg?.id, isEnabled));
  const masterSetQuery = useMasterSet(masterSetId);
  const isNew = !masterSetId;

  if (billing && !isEnabled) return <Navigate to={LIBRARY_PATH} replace />;

  const content =
    listQuery.isError || masterSetQuery.isError ? (
      <LoadErrorCallout
        message={t("errors.loadFailed")}
        onRetry={() => {
          void listQuery.refetch();
          if (!isNew) void masterSetQuery.refetch();
        }}
      />
    ) : listQuery.isPending || (!isNew && masterSetQuery.isPending) ? (
      <SettingsSectionsSkeleton sections={MASTER_SET_EDITOR_SKELETON_SECTIONS} />
    ) : !listQuery.data.canEdit ? (
      <Callout variant="info">{t("managersOnly")}</Callout>
    ) : !isNew && !masterSetQuery.data ? (
      <EmptyState icon={IconListCheck} title={t("errors.notFound")} />
    ) : (
      <MasterSetEditorForm key={masterSetId ?? "new"} masterSet={masterSetQuery.data ?? null} />
    );

  return (
    <MasterSetPage
      title={t(isNew ? "new" : "editor.title")}
      backTo={masterSetId ? masterSetPath(masterSetId) : MASTER_SETS_PATH}
    >
      {content}
    </MasterSetPage>
  );
}
