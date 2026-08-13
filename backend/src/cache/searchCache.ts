import { env } from "../config/env.js";
import type { SearchParams } from "../ebay/types.js";
import type { RankedItem } from "../ranking/types.js";

/**
 * Einfacher In-Memory-TTL-Cache fuer fertige (bereits KI-gerankte) Suchergebnisse.
 *
 * Zweck: sowohl das eBay Free-Tier-Limit (5.000 Calls/Tag) als auch die
 * LLM-Kosten schonen, indem identische Suchanfragen (gleiche Query + Filter)
 * innerhalb der TTL nicht erneut live gegen Browse API + LLM gefahren werden.
 *
 * Fuer den Produktivbetrieb mit mehreren Server-Instanzen sollte dies durch
 * einen geteilten Cache (z.B. Redis) ersetzt werden - die Schnittstelle
 * (get/set mit normalisiertem Key) bleibt dabei gleich.
 */

export interface CachedSearchResult {
  total: number;
  items: RankedItem[];
  appliedPriceRange?: { minPrice?: number; maxPrice?: number };
}

interface CacheEntry {
  value: CachedSearchResult;
  expiresAt: number;
}

const store = new Map<string, CacheEntry>();

/** Erzeugt einen stabilen Cache-Key unabhaengig von der Parameter-Reihenfolge. */
function buildCacheKey(params: SearchParams): string {
  const normalized = Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join("&");
  return normalized;
}

export function getCachedSearch(params: SearchParams): CachedSearchResult | null {
  const key = buildCacheKey(params);
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value;
}

export function setCachedSearch(
  params: SearchParams,
  value: CachedSearchResult,
): void {
  const key = buildCacheKey(params);
  store.set(key, {
    value,
    expiresAt: Date.now() + env.SEARCH_CACHE_TTL_SECONDS * 1000,
  });
}

/** Entfernt abgelaufene Eintraege, um Speicherwachstum zu begrenzen. */
export function pruneExpiredCacheEntries(): void {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.expiresAt) store.delete(key);
  }
}

export function getCacheSize(): number {
  return store.size;
}
