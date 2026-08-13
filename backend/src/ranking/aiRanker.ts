import { z } from "zod";
import { env } from "../config/env.js";
import type { EnrichedItem } from "../ebay/types.js";
import { rankItemsHeuristically } from "./heuristicRanker.js";
import { callChatCompletionJson } from "./llmClient.js";
import { buildRankingMessages } from "./prompt.js";
import type { RankedItem } from "./types.js";

export type { RankedItem } from "./types.js";

const llmResponseSchema = z.object({
  recommendations: z
    .array(
      z.object({
        itemId: z.string(),
        score: z.number().min(0).max(100),
        reasoning: z.string(),
      }),
    )
    .min(1),
});

/**
 * Baustein 2: laesst ein LLM die Rohtreffer der Browse API bewerten, filtern
 * und ranken (Preis-Leistung, Zustand, Versand, Verkaeuferbewertung) statt
 * sie nur zu sortieren. Liefert eine kuratierte Teilmenge mit Score +
 * verstaendlicher Begruendung pro Angebot.
 *
 * Faellt auf eine regelbasierte Heuristik zurueck, wenn kein LLM_API_KEY
 * konfiguriert ist oder der LLM-Aufruf/die Antwort fehlschlaegt - die Suche
 * bleibt dadurch auch ohne (funktionierendes) LLM benutzbar.
 */
export async function rankItems(
  items: EnrichedItem[],
  query: string,
): Promise<RankedItem[]> {
  if (items.length === 0) return [];

  if (!env.LLM_API_KEY) {
    console.info("[aiRanker] LLM_API_KEY nicht gesetzt - nutze heuristisches Ranking.");
    return rankItemsHeuristically(items);
  }

  try {
    return await rankItemsWithLlm(items, query);
  } catch (error) {
    console.error(
      "[aiRanker] KI-Ranking fehlgeschlagen, falle auf heuristisches Ranking zurueck:",
      error,
    );
    return rankItemsHeuristically(items);
  }
}

async function rankItemsWithLlm(
  items: EnrichedItem[],
  query: string,
): Promise<RankedItem[]> {
  // Nur eine begrenzte Anzahl Treffer an das LLM senden, um Tokenkosten und
  // Latenz pro Suche zu begrenzen.
  const candidateItems = items.slice(0, env.LLM_MAX_INPUT_ITEMS);
  const messages = buildRankingMessages(query, candidateItems, env.LLM_MAX_RESULTS);

  const rawContent = await callChatCompletionJson(messages);

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawContent);
  } catch {
    throw new Error(`LLM-Antwort war kein valides JSON: ${rawContent.slice(0, 500)}`);
  }

  const { recommendations } = llmResponseSchema.parse(parsedJson);
  const itemsById = new Map(candidateItems.map((item) => [item.itemId, item]));

  const ranked = recommendations
    .map((rec): RankedItem | null => {
      const item = itemsById.get(rec.itemId);
      if (!item) return null;
      return { ...item, aiScore: rec.score, aiReasoning: rec.reasoning };
    })
    .filter((item): item is RankedItem => item !== null)
    .sort((a, b) => (b.aiScore ?? 0) - (a.aiScore ?? 0));

  if (ranked.length === 0) {
    throw new Error(
      "LLM lieferte ausschliesslich unbekannte itemIds - keine verwertbare Empfehlung.",
    );
  }

  return ranked.slice(0, env.LLM_MAX_RESULTS);
}
