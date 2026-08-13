import { env } from "../config/env.js";
import type { EnrichedItem } from "../ebay/types.js";
import type { RankedItem } from "./types.js";

/**
 * Regelbasierter Fallback, falls kein LLM_API_KEY konfiguriert ist oder der
 * LLM-Aufruf fehlschlaegt. Liefert weiterhin eine kuratierte, begruendete
 * Auswahl statt einer reinen Ergebnisliste - nur ohne Sprachmodell.
 *
 * Gewichtung: Preis (relativ zur Spanne der Trefferliste) 50%,
 * Versandkosten 20%, Verkaeuferbewertung 30%.
 */
function scoreItem(item: EnrichedItem, prices: number[]): number {
  const price = Number(item.price?.value ?? NaN);
  let priceScore = 60;
  if (Number.isFinite(price) && prices.length > 1) {
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    priceScore = max === min ? 100 : 100 - ((price - min) / (max - min)) * 100;
  }

  const shippingCost = Number(item.shippingOptions?.[0]?.shippingCost?.value ?? 0);
  const shippingScore = Number.isFinite(shippingCost)
    ? Math.max(0, 100 - shippingCost * 5)
    : 70;

  const feedback = Number(item.seller?.feedbackPercentage ?? NaN);
  const sellerScore = Number.isFinite(feedback) ? feedback : 70;

  return Math.round(priceScore * 0.5 + shippingScore * 0.2 + sellerScore * 0.3);
}

function buildReasoning(item: EnrichedItem): string {
  const parts: string[] = [];
  const shippingCost = Number(item.shippingOptions?.[0]?.shippingCost?.value ?? NaN);

  if (shippingCost === 0) parts.push("kostenloser Versand");
  if (item.seller?.feedbackPercentage) {
    parts.push(`${item.seller.feedbackPercentage}% positive Verkäuferbewertungen`);
  }
  if (item.condition) parts.push(`Zustand: ${item.condition}`);

  return parts.length > 0
    ? `Gutes Preis-Leistungs-Verhältnis, ${parts.join(", ")}.`
    : "Solides Preis-Leistungs-Verhältnis im Vergleich zu den übrigen Angeboten.";
}

export function rankItemsHeuristically(items: EnrichedItem[]): RankedItem[] {
  const prices = items
    .map((item) => Number(item.price?.value ?? NaN))
    .filter((value) => Number.isFinite(value));

  return items
    .map((item): RankedItem => ({
      ...item,
      aiScore: scoreItem(item, prices),
      aiReasoning: buildReasoning(item),
    }))
    .sort((a, b) => (b.aiScore ?? 0) - (a.aiScore ?? 0))
    .slice(0, env.LLM_MAX_RESULTS);
}
