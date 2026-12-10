import type { SettingsSectionSkeletonProps } from "@/lib/interfaces/skeletons";

export const MASTER_SETS_PATH = "/app/master-sets";
export const MASTER_SET_NEW_PATH = `${MASTER_SETS_PATH}/new`;
export const MASTER_SET_ROUTE_PATH = `${MASTER_SETS_PATH}/:masterSetId`;
export const MASTER_SET_EDIT_ROUTE_PATH = `${MASTER_SETS_PATH}/:masterSetId/edit`;
export const MASTER_SETS_QUERY_KEY = "master-sets";
export const MASTER_SET_CARD_SEARCH_QUERY_KEY = "master-set-card-search";
export const MASTER_SET_DEFAULT_LANGUAGE = "en";
export const MASTER_SET_SEARCH_MIN_LENGTH = 2;
export const MASTER_SET_SEARCH_QUERY_MAX_LENGTH = 100;
export const MASTER_SET_SEARCH_PAGES_MAX = 5;
export const MASTER_SET_SLOT_FILTERS = ["all", "missing", "owned"] as const;
export const MASTER_SETS_SKELETON_ROWS = 4;
export const MASTER_SET_SKELETON_SLOTS = 12;
export const MASTER_SET_EDITOR_SKELETON_SECTIONS: readonly SettingsSectionSkeletonProps[] = [
  { fields: 1 },
  { fields: 4 },
];
export const MASTER_SET_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 md:gap-2 xl:grid-cols-8";

export function masterSetPath(masterSetId: string): string {
  return `${MASTER_SETS_PATH}/${masterSetId}`;
}

export function masterSetEditPath(masterSetId: string): string {
  return `${masterSetPath(masterSetId)}/edit`;
}
