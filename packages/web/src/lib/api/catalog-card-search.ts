import { apiGet } from "@/lib/api/client";
import {
  CATALOG_CARD_SEARCH_MIN_LENGTH,
  CATALOG_CARD_SEARCH_PAGES_MAX,
  CATALOG_CARD_SEARCH_QUERY_KEY,
} from "@/lib/constants/catalog-card-search";
import type { CatalogCardMatch } from "@/lib/interfaces/catalog-card-search";
import {
  lookingForCardKey,
  masterSetSlotsOfCard,
  type CardSearchPage,
  type Result,
} from "@magic-vault/shared";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";

export const catalogCardSearchQueryOptions = (
  orgId: string | undefined,
  gameKey: string,
  lang: string,
  query: string,
) =>
  queryOptions({
    queryKey: [CATALOG_CARD_SEARCH_QUERY_KEY, orgId, gameKey, lang, query] as const,
    queryFn: async ({ signal }) => {
      const matches = new Map<string, CatalogCardMatch>();
      let offset: number | null = 0;
      for (let page = 0; page < CATALOG_CARD_SEARCH_PAGES_MAX && offset !== null; page += 1) {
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
    enabled: !!orgId && !!gameKey && query.length >= CATALOG_CARD_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
  });
