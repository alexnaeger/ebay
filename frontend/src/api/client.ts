import type { SearchFilters, SearchResponse } from "../types";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://localhost:4000";

export class ApiError extends Error {}

/**
 * Fragt die kuratierte, KI-gerankte Angebotsliste beim eigenen Backend ab
 * (welches wiederum die eBay Browse API kapselt). Das Frontend spricht nie
 * direkt mit eBay.
 */
export async function fetchSearchResults(
  query: string,
  filters: SearchFilters = {},
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query });

  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.condition) params.set("condition", filters.condition);
  if (filters.freeShippingOnly) params.set("freeShippingOnly", "true");
  if (filters.sort) params.set("sort", filters.sort);

  const response = await fetch(`${API_BASE_URL}/api/search?${params.toString()}`);

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      body?.error ?? `Suche fehlgeschlagen (Status ${response.status})`,
    );
  }

  return (await response.json()) as SearchResponse;
}
