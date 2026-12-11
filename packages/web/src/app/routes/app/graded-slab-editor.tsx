import { Callout } from "@/components/callout";
import { EmptyState } from "@/components/empty-state";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { SettingsSectionsSkeleton } from "@/components/settings-section-skeleton";
import { useBilling } from "@/features/billing/api/use-billing";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { useGradedSlabList } from "@/features/graded-slabs/api/use-graded-slab-list";
import { GradedSlabEditorForm } from "@/features/graded-slabs/components/graded-slab-editor-form";
import { LibraryDetailPage } from "@/components/library-detail-page";
import {
  GRADED_SLABS_PATH,
  GRADED_SLAB_EDITOR_SKELETON_SECTIONS,
} from "@/lib/constants/graded-slabs";
import { LIBRARY_PATH } from "@/lib/constants/nav";
import { IconCertificate } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { Navigate, useParams } from "react-router-dom";

export default function GradedSlabEditorRoutePage() {
  const { t } = useTranslation("graded-slabs");
  const { slabId } = useParams();
  const { billing } = useBilling();
  const isEnabled = useFeatureFlag("gradedSlabs");
  const listQuery = useGradedSlabList();
  const slab = listQuery.data?.slabs.find((candidate) => candidate.id === slabId) ?? null;

  if (billing && !isEnabled) return <Navigate to={LIBRARY_PATH} replace />;

  const content = listQuery.isError ? (
    <LoadErrorCallout message={t("errors.loadFailed")} onRetry={() => void listQuery.refetch()} />
  ) : listQuery.isPending ? (
    <SettingsSectionsSkeleton sections={GRADED_SLAB_EDITOR_SKELETON_SECTIONS} />
  ) : !listQuery.data.canEdit ? (
    <Callout variant="info">{t("managersOnly")}</Callout>
  ) : slabId && !slab ? (
    <EmptyState icon={IconCertificate} title={t("errors.notFound")} />
  ) : (
    <GradedSlabEditorForm
      key={slabId ?? "new"}
      slab={slab}
      currency={listQuery.data.currency}
    />
  );

  return (
    <LibraryDetailPage title={t(slabId ? "editor.title" : "new")} backTo={GRADED_SLABS_PATH}>
      {content}
    </LibraryDetailPage>
  );
}
