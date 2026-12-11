import type { SettingsSectionSkeletonProps } from "@/lib/interfaces/skeletons";

export const GRADED_SLABS_PATH = "/app/slabs";
export const GRADED_SLAB_NEW_PATH = `${GRADED_SLABS_PATH}/new`;
export const GRADED_SLAB_EDIT_ROUTE_PATH = `${GRADED_SLABS_PATH}/:slabId/edit`;
export const GRADED_SLABS_QUERY_KEY = "graded-slabs";
export const GRADED_SLABS_SKELETON_TILES = 8;
export const GRADED_SLAB_DEFAULT_GRADER = "PSA";
export const GRADED_SLAB_DEFAULT_GRADE = 10;
export const GRADED_SLAB_EDITOR_SKELETON_SECTIONS: readonly SettingsSectionSkeletonProps[] = [
  { fields: 2 },
  { fields: 3 },
  { fields: 1 },
];
export const GRADED_SLAB_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 md:gap-2 xl:grid-cols-8";

export function gradedSlabEditPath(slabId: string): string {
  return `${GRADED_SLABS_PATH}/${slabId}/edit`;
}
