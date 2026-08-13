import type { EnrichedItem } from "../ebay/types.js";
import type { ChatMessage } from "./llmClient.js";

interface PromptItem {
  itemId: string;
  title: string;
  price?: string;
  currency?: string;
  shippingCost: string;
  condition?: string;
  sellerFeedbackPercentage?: string;
  sellerFeedbackScore?: number;
  buyingOptions?: string[];
}

function toPromptItem(item: EnrichedItem): PromptItem {
  return {
    itemId: item.itemId,
    title: item.title,
    price: item.price?.value,
    currency: item.price?.currency,
    shippingCost: item.shippingOptions?.[0]?.shippingCost?.value ?? "0",
    condition: item.condition,
    sellerFeedbackPercentage: item.seller?.feedbackPercentage,
    sellerFeedbackScore: item.seller?.feedbackScore,
    buyingOptions: item.buyingOptions,
  };
}

/**
 * Baut die Chat-Nachrichten fuer das LLM-Ranking. Bewusst knapp gehalten
 * (nur die entscheidungsrelevanten Felder), um Tokenkosten pro Suche gering
 * zu halten.
 */
export function buildRankingMessages(
  query: string,
  items: EnrichedItem[],
  maxResults: number,
): ChatMessage[] {
  const promptItems = items.map(toPromptItem);

  const system = [
    "Du bist ein neutraler, unabhaengiger Einkaufsberater fuer eBay-Angebote.",
    "Du bewertest AUSSCHLIESSLICH anhand der gelieferten Daten: Preis, Versandkosten, Artikelzustand und Verkaeuferbewertung.",
    "Du triffst keine Annahmen ueber Marken, Verkaeufer oder Merkmale, die nicht in den Daten stehen.",
    "Antworte ausschliesslich mit validem JSON, ohne Erklaerungen ausserhalb des JSON und ohne Markdown-Codeblock.",
  ].join(" ");

  const user = [
    `Nutzer-Suchanfrage: "${query}"`,
    "",
    `Waehle aus der folgenden Liste von eBay-Angeboten die bis zu ${maxResults} besten Angebote nach Gesamtwert aus`,
    "(Preis-Leistung UND Artikelzustand UND Versandkosten UND Verkaeuferbewertung gemeinsam betrachtet, nicht nur der guenstigste Preis).",
    "Vergib je ausgewaehltem Angebot einen score von 0 bis 100 (100 = bestes Gesamtpaket) und sortiere die Auswahl absteigend nach score.",
    "Formuliere je Angebot eine kurze, fuer Laien verstaendliche Begruendung auf Deutsch (max. 20 Woerter),",
    "die konkret auf Preis, Zustand, Versand oder Verkaeuferbewertung eingeht.",
    "Lass Angebote mit auffaellig schlechter Verkaeuferbewertung weg, wenn ausreichend bessere Alternativen vorhanden sind.",
    "",
    "Angebote (JSON-Array):",
    JSON.stringify(promptItems),
    "",
    'Antworte NUR mit JSON in exakt diesem Format: {"recommendations":[{"itemId":"<itemId aus der Liste>","score":0,"reasoning":"..."}]}',
  ].join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}
