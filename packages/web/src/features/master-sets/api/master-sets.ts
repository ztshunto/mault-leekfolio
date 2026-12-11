import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/client";
import { MASTER_SETS_QUERY_KEY } from "@/lib/constants/master-sets";
import {
  toMasterSetSlotRef,
  type MasterSetDetail,
  type MasterSetFormValues,
  type MasterSetList,
  type MasterSetResult,
} from "@magic-vault/shared";
import { queryOptions } from "@tanstack/react-query";

export const masterSetKeys = {
  all: (orgId: string | undefined) => [MASTER_SETS_QUERY_KEY, orgId] as const,
  list: (orgId: string | undefined) => [MASTER_SETS_QUERY_KEY, orgId, "list"] as const,
  detail: (orgId: string | undefined, masterSetId: string | undefined) =>
    [MASTER_SETS_QUERY_KEY, orgId, "detail", masterSetId] as const,
};

export const masterSetListQueryOptions = (orgId: string | undefined, isEnabled: boolean) =>
  queryOptions({
    queryKey: masterSetKeys.list(orgId),
    queryFn: async ({ signal }) => {
      const result = await apiGet<MasterSetResult<MasterSetList>>("/api/master-sets", { signal });
      if (!result.success || !result.data) throw new Error(result.message);
      return result.data;
    },
    enabled: !!orgId && isEnabled,
    refetchOnMount: "always",
  });

export const masterSetQueryOptions = (
  orgId: string | undefined,
  masterSetId: string | undefined,
  isEnabled: boolean,
) =>
  queryOptions({
    queryKey: masterSetKeys.detail(orgId, masterSetId),
    queryFn: async ({ signal }) => {
      const result = await apiGet<MasterSetResult<MasterSetDetail>>(
        `/api/master-sets/${masterSetId}`,
        { signal },
      );
      if (result.errorCode === "notFound") return null;
      if (!result.success || !result.data) throw new Error(result.message);
      return result.data;
    },
    enabled: !!orgId && !!masterSetId && isEnabled,
    refetchOnMount: "always",
  });

export function saveMasterSet(
  masterSetId: string | undefined,
  values: MasterSetFormValues,
): Promise<MasterSetResult<{ id: string }>> {
  const input = { name: values.name, slots: values.slots.map(toMasterSetSlotRef) };
  return masterSetId
    ? apiPut<MasterSetResult<{ id: string }>>(`/api/master-sets/${masterSetId}`, input)
    : apiPost<MasterSetResult<{ id: string }>>("/api/master-sets", input);
}

export function deleteMasterSet(masterSetId: string): Promise<MasterSetResult<never>> {
  return apiDelete<MasterSetResult<never>>(`/api/master-sets/${masterSetId}`);
}
