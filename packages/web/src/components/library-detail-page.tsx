import { MobilePageHeader } from "@/components/mobile-page-header";
import { PageHeader } from "@/components/page-header";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { MOBILE_PAGE_BODY_CLASS } from "@/lib/constants/nav";
import type { LibraryDetailPageProps } from "@/lib/interfaces/library";

export function LibraryDetailPage({
  title,
  description,
  backTo,
  actions,
  children,
}: LibraryDetailPageProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <MobilePageHeader title={title} subtitle={description} backTo={backTo} actions={actions} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={MOBILE_PAGE_BODY_CLASS}>{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <PageHeader title={title} description={description} backTo={backTo} actions={actions} />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 md:gap-2 md:px-3 md:py-2">
        {children}
      </div>
    </div>
  );
}
