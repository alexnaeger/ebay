import type { EnrichedItem } from "../ebay/types.js";

/** Angereichertes Item inkl. KI- (oder Fallback-Heuristik-) Bewertung. */
export interface RankedItem extends EnrichedItem {
  aiScore?: number;
  aiReasoning?: string;
}
