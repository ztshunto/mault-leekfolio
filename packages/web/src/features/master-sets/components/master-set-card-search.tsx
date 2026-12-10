import { CardImage } from "@/components/card-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollections } from "@/features/collections/api/use-collections";
import { useOrg } from "@/features/companies/api/use-organization";
import { masterSetCardSearchQueryOptions } from "@/features/master-sets/api/master-sets";
import { useFinishLabel } from "@/features/master-sets/api/use-finish-label";
import { publicGamesQueryOptions } from "@/features/trade-offers/api/public-trade-offers";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  MASTER_SET_DEFAULT_LANGUAGE,
  MASTER_SET_SEARCH_MIN_LENGTH,
  MASTER_SET_SEARCH_QUERY_MAX_LENGTH,
} from "@/lib/constants/master-sets";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants/timing";
import type { MasterSetCardSearchProps } from "@/lib/interfaces/master-sets";
import { lookingForCardSubtitle, masterSetSlotKey } from "@magic-vault/shared";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

export function MasterSetCardSearch({ slots, disabled, onAdd }: MasterSetCardSearchProps) {
  const { t } = useTranslation("master-sets");
  const finishLabel = useFinishLabel();
  const { activeOrg } = useOrg();
  const { activeCollection } = useCollections();
  const gameSelectId = useId();
  const languageSelectId = useId();
  const searchId = useId();
  const { data: games = [] } = useQuery(publicGamesQueryOptions);
  const [chosenGameKey, setChosenGameKey] = useState<string | null>(null);
  const [chosenLanguage, setChosenLanguage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const preferredGameKey = chosenGameKey ?? activeCollection?.game?.key;
  const game = games.find((candidate) => candidate.key === preferredGameKey) ?? games[0];
  const gameKey = game?.key ?? "";
  const languages = game?.languages ?? [];
  const defaultLanguage = languages.includes(MASTER_SET_DEFAULT_LANGUAGE)
    ? MASTER_SET_DEFAULT_LANGUAGE
    : (languages[0] ?? MASTER_SET_DEFAULT_LANGUAGE);
  const language =
    chosenLanguage && languages.includes(chosenLanguage) ? chosenLanguage : defaultLanguage;
  const debouncedQuery = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const isSearching = debouncedQuery.length >= MASTER_SET_SEARCH_MIN_LENGTH;
  const { data, isFetching, isError, isPlaceholderData } = useQuery(
    masterSetCardSearchQueryOptions(activeOrg?.id, gameKey, language, debouncedQuery),
  );
  const matches = isSearching && data ? data.matches : [];
  const addedKeys = new Set(slots.map(masterSetSlotKey));
  const unaddedSlots = matches
    .flatMap((match) => match.slots)
    .filter((slot) => !addedKeys.has(masterSetSlotKey(slot)));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-x-1.5 gap-y-2.5">
        <div className="flex w-40 flex-col gap-1 max-sm:w-full">
          <label htmlFor={gameSelectId} className="text-xs text-foreground/70">
            {t("search.game")}
          </label>
          <Select
            value={gameKey}
            disabled={disabled}
            onValueChange={(next) => setChosenGameKey(next as string)}
          >
            <SelectTrigger id={gameSelectId} className="w-full">
              <SelectValue>{game?.name ?? gameKey}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {games.map((option) => (
                <SelectItem key={option.key} value={option.key}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {languages.length > 1 && (
          <div className="flex w-28 flex-col gap-1 max-sm:w-full">
            <label htmlFor={languageSelectId} className="text-xs text-foreground/70">
              {t("search.language")}
            </label>
            <Select
              value={language}
              disabled={disabled}
              onValueChange={(next) => setChosenLanguage(next as string)}
            >
              <SelectTrigger id={languageSelectId} className="w-full">
                <SelectValue>{language.toUpperCase()}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {languages.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <label htmlFor={searchId} className="text-xs text-foreground/70">
            {t("search.label")}
          </label>
          <Input
            id={searchId}
            type="search"
            enterKeyHint="search"
            value={query}
            disabled={disabled}
            maxLength={MASTER_SET_SEARCH_QUERY_MAX_LENGTH}
            placeholder={t("search.placeholder")}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
        </div>
      </div>
      <p role="status" className="text-xs text-foreground/70">
        {isSearching && !isFetching && !isError
          ? t(data?.hasMore ? "search.tooManyResults" : "search.results", { count: matches.length })
          : ""}
      </p>
      {isError && (
        <p role="alert" className="text-xs text-destructive">
          {t("errors.searchFailed")}
        </p>
      )}
      {unaddedSlots.length > 0 && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={disabled || isPlaceholderData}
          onClick={() => onAdd(unaddedSlots)}
        >
          <IconPlus />
          {t("search.addAll", { count: unaddedSlots.length })}
        </Button>
      )}
      {matches.length > 0 && (
        <ul className="flex max-h-96 flex-col divide-y divide-border overflow-y-auto rounded-lg bg-foreground/6">
          {matches.map((match) => {
            const [card] = match.slots;
            const isAdded = match.slots.every((slot) => addedKeys.has(masterSetSlotKey(slot)));
            return (
              <li key={match.key} className="flex items-center gap-2 p-2">
                <span className="aspect-[2.5/3.5] w-10 shrink-0 overflow-hidden rounded-sm md:w-8">
                  <CardImage src={card.imageUrl ?? undefined} alt="" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-control font-medium">{card.name}</span>
                  <span className="truncate text-xs text-foreground/70">
                    {lookingForCardSubtitle(card)}
                  </span>
                  <span className="truncate text-xs text-foreground/70">
                    {match.slots.map((slot) => finishLabel(slot.finish)).join(", ")}
                  </span>
                </div>
                {isAdded ? (
                  <span className="flex shrink-0 items-center gap-1 text-xs text-foreground/70">
                    <IconCheck className="size-4" aria-hidden />
                    {t("search.added")}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-label={t("search.addCard", {
                      name: card.name,
                      printing: lookingForCardSubtitle(card),
                    })}
                    onClick={() => onAdd(match.slots)}
                  >
                    <IconPlus />
                    {t("search.add")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
