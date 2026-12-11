import { MobilePageHeader } from "@/components/mobile-page-header";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/features/billing/api/use-billing";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { GradedSlabList } from "@/features/graded-slabs/components/graded-slab-list";
import { LibraryPageHeader } from "@/features/library/components/library-page-header";
import { LibraryViewTabs } from "@/features/library/components/library-view-tabs";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { GRADED_SLAB_NEW_PATH } from "@/lib/constants/graded-slabs";
import {
  LIBRARY_PATH,
  MOBILE_ICON_BUTTON_CLASS,
  MOBILE_NAV_SCROLL_PADDING_CLASS,
  MOBILE_PAGE_BODY_CLASS,
} from "@/lib/constants/nav";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { Link, Navigate } from "react-router-dom";

export default function GradedSlabsPage() {
  const { t } = useTranslation("graded-slabs");
  const { t: tHome } = useTranslation("home");
  const isMobile = useIsMobile();
  const { billing } = useBilling();
  const isEnabled = useFeatureFlag("gradedSlabs");

  if (billing && !isEnabled) return <Navigate to={LIBRARY_PATH} replace />;

  if (isMobile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <MobilePageHeader
          title={tHome("library.title")}
          actions={
            <Button
              variant="outline"
              size="icon"
              className={MOBILE_ICON_BUTTON_CLASS}
              aria-label={t("new")}
              nativeButton={false}
              render={<Link to={GRADED_SLAB_NEW_PATH} />}
            >
              <IconPlus />
            </Button>
          }
        >
          <LibraryViewTabs value="slabs" />
        </MobilePageHeader>
        <div className={cn("min-h-0 flex-1 overflow-y-auto", MOBILE_NAV_SCROLL_PADDING_CLASS)}>
          <div className={MOBILE_PAGE_BODY_CLASS}>
            <GradedSlabList />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <LibraryPageHeader
        view="slabs"
        description={t("description")}
        actions={
          <Button nativeButton={false} render={<Link to={GRADED_SLAB_NEW_PATH} />}>
            <IconPlus />
            {t("new")}
          </Button>
        }
      />
      <div className="flex w-full flex-col gap-5 p-4 md:gap-2 md:px-3 md:py-2">
        <GradedSlabList />
      </div>
    </div>
  );
}
