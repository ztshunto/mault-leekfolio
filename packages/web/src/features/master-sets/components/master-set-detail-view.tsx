import { DeleteDialog } from "@/components/delete-dialog";
import { EmptyState } from "@/components/empty-state";
import { ResponsiveSegmented } from "@/components/responsive-segmented";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOrg } from "@/features/companies/api/use-organization";
import { deleteMasterSet, masterSetKeys } from "@/features/master-sets/api/master-sets";
import { MasterSetPage } from "@/features/master-sets/components/master-set-page";
import { MasterSetSlotGrid } from "@/features/master-sets/components/master-set-slot-grid";
import { MASTER_SETS_PATH, masterSetEditPath } from "@/lib/constants/master-sets";
import type { MasterSetDetailViewProps, MasterSetSlotFilter } from "@/lib/interfaces/master-sets";
import { toast } from "@/lib/toast";
import { ownedMasterSetSlotCount } from "@magic-vault/shared";
import { IconListCheck, IconPencil, IconTrash } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

export function MasterSetDetailView({ masterSet }: MasterSetDetailViewProps) {
  const { t } = useTranslation("master-sets");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrg();
  const [filter, setFilter] = useState<MasterSetSlotFilter>("all");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const totalCount = masterSet.slots.length;
  const ownedCount = ownedMasterSetSlotCount(masterSet.slots);
  const shownSlots = masterSet.slots.filter(
    (slot) => filter === "all" || slot.ownedCount > 0 === (filter === "owned"),
  );
  const progress = t("progress", { owned: ownedCount, total: totalCount });

  const remove = async () => {
    try {
      const result = await deleteMasterSet(masterSet.id);
      if (!result.success) {
        toast.error(t(`errors.${result.errorCode ?? "deleteFailed"}`));
        return;
      }
      navigate(MASTER_SETS_PATH, { replace: true });
      void queryClient.invalidateQueries({ queryKey: masterSetKeys.list(activeOrg?.id) });
      toast.success(t("deleted"));
    } catch {
      toast.error(t("errors.deleteFailed"));
    }
  };

  return (
    <MasterSetPage
      title={masterSet.name}
      description={progress}
      backTo={MASTER_SETS_PATH}
      actions={
        masterSet.canEdit ? (
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to={masterSetEditPath(masterSet.id)} />}
            >
              <IconPencil />
              {t("edit")}
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("delete.action")}
              onClick={() => setIsDeleteOpen(true)}
            >
              <IconTrash />
            </Button>
          </>
        ) : undefined
      }
    >
      <Progress size="lg" value={ownedCount} max={totalCount} aria-label={progress} />
      <ResponsiveSegmented
        label={t("filter.label")}
        items={[
          { key: "all" as const, label: t("filter.all", { count: totalCount }) },
          { key: "missing" as const, label: t("filter.missing", { count: totalCount - ownedCount }) },
          { key: "owned" as const, label: t("filter.owned", { count: ownedCount }) },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {shownSlots.length === 0 ? (
        <EmptyState
          size="compact"
          icon={IconListCheck}
          title={t(filter === "missing" ? "complete" : "noneOwned")}
        />
      ) : (
        <MasterSetSlotGrid slots={shownSlots} label={masterSet.name} />
      )}
      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={t("delete.title", { name: masterSet.name })}
        description={t("delete.description")}
        onConfirm={() => void remove()}
      />
    </MasterSetPage>
  );
}
