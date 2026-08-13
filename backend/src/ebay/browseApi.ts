import { EBAY_ENDPOINTS, env } from "../config/env.js";
import { getEbayAccessToken } from "./auth.js";
import type { EbaySearchResponse, SearchParams } from "./types.js";

/** Baut den eBay-"filter"-Query-Parameter aus den Suchparametern zusammen. */
function buildFilterString(params: SearchParams): string | undefined {
  const filters: string[] = [];

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const min = params.minPrice ?? "";
    const max = params.maxPrice ?? "";
    filters.push(`price:[${min}..${max}]`);
    filters.push("priceCurrency:EUR");
  }

  if (params.condition && params.condition !== "ALL") {
    const conditionMap: Record<string, string> = {
      NEW: "NEW",
      USED: "USED",
      REFURBISHED: "CERTIFIED_REFURBISHED|EXCELLENT_REFURBISHED|SELLER_REFURBISHED",
    };
    filters.push(`conditions:{${conditionMap[params.condition]}}`);
  }

  if (params.freeShippingOnly) {
    filters.push("maxDeliveryCost:0");
  }

  return filters.length > 0 ? filters.join(",") : undefined;
}

/**
 * Ruft die eBay Browse API (item_summary/search) auf und gibt die Rohdaten
 * zurueck. Rate Limits (Free Tier: 5.000 Calls/Tag) werden durch die
 * vorgeschaltete Cache-Schicht (siehe src/cache/searchCache.ts) geschont;
 * dieser Layer hier kennt nur den reinen API-Call.
 */
export async function searchEbayItems(
  params: SearchParams,
): Promise<EbaySearchResponse> {
  const accessToken = await getEbayAccessToken();

  const query = new URLSearchParams();
  query.set("q", params.query);
  query.set("limit", String(params.limit ?? 30));
  query.set("offset", String(params.offset ?? 0));

  if (params.categoryIds) query.set("category_ids", params.categoryIds);
  if (params.sort) query.set("sort", params.sort);

  const filter = buildFilterString(params);
  if (filter) query.set("filter", filter);

  const url = `${EBAY_ENDPOINTS.browseSearchUrl}?${query.toString()}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "X-EBAY-C-MARKETPLACE-ID": env.EBAY_MARKETPLACE_ID,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `eBay Browse API Fehler (${response.status} ${response.statusText}): ${errorBody}`,
    );
  }

  return (await response.json()) as EbaySearchResponse;
}
