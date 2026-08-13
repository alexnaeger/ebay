import { env } from "../config/env.js";
import type { EbayItemSummary, EnrichedItem } from "./types.js";

/**
 * Wandelt eine normale eBay-Artikel-URL in einen eBay-Partner-Network-Link (ePN)
 * um, ueber den Klicks/Kaeufe der Campaign ID zugeordnet und Provisionen
 * ausgeloest werden.
 *
 * eBay bietet zwei Wege:
 *  1) Die Browse API liefert bei aktivierter Affiliate-Konfiguration bereits
 *     ein Feld `itemAffiliateWebUrl` (bevorzugt, wenn vorhanden).
 *  2) Andernfalls wird der Link ueber den klassischen ePN "Network Link
 *     Generator"-Parametersatz (rover-Tracking) manuell zusammengebaut.
 */
export function buildAffiliateUrl(item: EbayItemSummary): string {
  if (item.itemAffiliateWebUrl) {
    return item.itemAffiliateWebUrl;
  }

  // Fallback: klassischer eBay Partner Network Tracking-Link (Rover-Format).
  // campid = ePN Campaign ID, mkevt=1 kennzeichnet einen Tracking-Klick,
  // mkcid=1 = eBay Partner Network, toolid = Tool-Kennung.
  const trackingParams = new URLSearchParams({
    mkevt: "1",
    mkcid: "1",
    mkrid: "1",
    campid: env.EPN_CAMPAIGN_ID,
    toolid: "10001",
  });

  if (env.EPN_CUSTOM_ID) {
    trackingParams.set("customid", env.EPN_CUSTOM_ID);
  }

  const separator = item.itemWebUrl.includes("?") ? "&" : "?";
  return `${item.itemWebUrl}${separator}${trackingParams.toString()}`;
}

/** Reichert eine Liste von eBay-Items um den fertigen Affiliate-Link an. */
export function enrichItemsWithAffiliateLinks(
  items: EbayItemSummary[],
): EnrichedItem[] {
  return items.map((item) => ({
    ...item,
    affiliateUrl: buildAffiliateUrl(item),
  }));
}
