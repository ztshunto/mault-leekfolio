import type { MasterSetCardSlot } from "@magic-vault/shared";
import type { ReactNode } from "react";

export interface CatalogCardMatch {
  key: string;
  slots: MasterSetCardSlot[];
}

export interface CatalogCardSearchProps {
  disabled: boolean;
  renderMatchAction: (match: CatalogCardMatch) => ReactNode;
  renderResultsAction?: (matches: CatalogCardMatch[], isStale: boolean) => ReactNode;
}
