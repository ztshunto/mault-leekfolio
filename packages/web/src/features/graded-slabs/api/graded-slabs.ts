import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/client";
import { GRADED_SLABS_QUERY_KEY } from "@/lib/constants/graded-slabs";
import {
  toGradedSlabInput,
  type GradedSlabFormValues,
  type GradedSlabList,
  type GradedSlabResult,
} from "@magic-vault/shared";
import { queryOptions } from "@tanstack/react-query";

export const gradedSlabKeys = {
  list: (orgId: string | undefined) => [GRADED_SLABS_QUERY_KEY, orgId] as const,
};

export const gradedSlabListQueryOptions = (orgId: string | undefined, isEnabled: boolean) =>
  queryOptions({
    queryKey: gradedSlabKeys.list(orgId),
    queryFn: async ({ signal }) => {
      const result = await apiGet<GradedSlabResult<GradedSlabList>>("/api/graded-slabs", {
        signal,
      });
      if (!result.success || !result.data) throw new Error(result.message);
      return result.data;
    },
    enabled: !!orgId && isEnabled,
    refetchOnMount: "always",
  });

export function saveGradedSlab(
  slabId: string | undefined,
  values: GradedSlabFormValues,
): Promise<GradedSlabResult<{ id: string }>> {
  if (!values.card) throw new Error("A slab needs a card.");
  const input = toGradedSlabInput({ ...values, ...values.card });
  return slabId
    ? apiPut<GradedSlabResult<{ id: string }>>(`/api/graded-slabs/${slabId}`, input)
    : apiPost<GradedSlabResult<{ id: string }>>("/api/graded-slabs", input);
}

export function deleteGradedSlab(slabId: string): Promise<GradedSlabResult<never>> {
  return apiDelete<GradedSlabResult<never>>(`/api/graded-slabs/${slabId}`);
}
