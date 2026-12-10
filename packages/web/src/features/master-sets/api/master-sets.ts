import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/client";
import {
  MASTER_SETS_QUERY_KEY,
  MASTER_SET_CARD_SEARCH_QUERY_KEY,
  MASTER_SET_SEARCH_MIN_LENGTH,
  MASTER_SET_SEARCH_PAGES_MAX,
} from "@/lib/constants/master-sets";
import type { MasterSetCardMatch } from "@/lib/interfaces/master-sets";
import {
  lookingForCardKey,
  masterSetSlotsOfCard,
  toMasterSetSlotRef,
  type CardSearchPage,
  type MasterSetDetail,
  type MasterSetFormValues,
  type MasterSetList,
  type MasterSetResult,
  type Result,
} from "@magic-vault/shared";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";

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

export const masterSetCardSearchQueryOptions = (
  orgId: string | undefined,
  gameKey: string,
  lang: string,
  query: string,
) =>
  queryOptions({
    queryKey: [MASTER_SET_CARD_SEARCH_QUERY_KEY, orgId, gameKey, lang, query] as const,
    queryFn: async ({ signal }) => {
      const matches = new Map<string, MasterSetCardMatch>();
      let offset: number | null = 0;
      for (let page = 0; page < MASTER_SET_SEARCH_PAGES_MAX && offset !== null; page += 1) {
        const params = new URLSearchParams({ gameKey, lang, q: query, offset: String(offset) });
        const result: Result<CardSearchPage> = await apiGet<Result<CardSearchPage>>(
          `/api/cards/search?${params}`,
          { signal },
        );
        for (const card of result.data?.cards ?? []) {
          const slots = masterSetSlotsOfCard(card, gameKey, lang);
          const key = lookingForCardKey(slots[0]);
          matches.set(key, { key, slots });
        }
        offset = result.data?.nextOffset ?? null;
      }
      return { matches: [...matches.values()], hasMore: offset !== null };
    },
    enabled: !!orgId && !!gameKey && query.length >= MASTER_SET_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
  });
