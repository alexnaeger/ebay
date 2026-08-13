import { z } from "zod";
import { env } from "../config/env.js";
import { callChatCompletionJson } from "./llmClient.js";

export interface InferredPriceRange {
  minPrice?: number;
  maxPrice?: number;
}

const priceRangeSchema = z.object({
  minPrice: z.number().nonnegative().nullable(),
  maxPrice: z.number().nonnegative().nullable(),
});

/**
 * Laesst das LLM eine grosszuegige, realistische Preisspanne (in EUR) fuer
 * das gesuchte PRODUKT SELBST schaetzen - nicht fuer Zubehoer wie Huellen,
 * Kabel oder Ersatzteile, das bei eBay-Textsuchen sonst mit auftaucht.
 *
 * Die Spanne wird bewusst weit geschaetzt (siehe Prompt), damit sie
 * unterschiedliche Zustaende/Auspraegungen nicht ausschliesst - sie soll nur
 * eindeutig zu billiges Zubehoer aus der eBay-Suche filtern, nicht die
 * Ergebnisse stark einschraenken.
 *
 * Liefert `null`, wenn kein LLM konfiguriert ist, die Anfrage fehlschlaegt
 * oder keine sinnvolle Spanne ermittelt werden konnte - der Aufrufer soll in
 * dem Fall ohne Preisfilter weitersuchen.
 */
export async function inferRealisticPriceRange(
  query: string,
): Promise<InferredPriceRange | null> {
  if (!env.LLM_API_KEY) return null;

  try {
    const messages = [
      {
        role: "system" as const,
        content:
          "Du schaetzt realistische Marktpreise (in Euro) fuer Produkte auf eBay, " +
          "um Zubehoer (z.B. Huellen, Kabel, Ladegeraete, Ersatzteile) aus Textsuchen " +
          "herauszufiltern. Antworte ausschliesslich mit validem JSON, ohne Erklaerungen.",
      },
      {
        role: "user" as const,
        content: [
          `Suchanfrage: "${query}"`,
          "",
          "Schaetze eine GROSSZUEGIGE, realistische Preisspanne in Euro fuer das gesuchte",
          "PRODUKT SELBST (nicht fuer Zubehoer wie Huellen, Schutzfolien, Kabel, Ladegeraete",
          "oder Ersatzteile).",
          "Die Spanne soll absichtlich breit sein, damit unterschiedliche Zustaende",
          "(stark gebraucht bis neu) und Auspraegungen (z.B. Speichergroessen) noch",
          "hineinpassen. Sie soll NUR eindeutig zu billiges Zubehoer ausschliessen, die",
          "Suche aber nicht stark einschraenken.",
          "Wenn die Anfrage zu generisch/mehrdeutig ist, um eine sinnvolle",
          "produktspezifische Spanne zu schaetzen (z.B. \"schuhe\", \"geschenk\"), antworte",
          "mit null-Werten.",
          "",
          'Antworte NUR mit JSON in diesem Format: {"minPrice": number|null, "maxPrice": number|null}',
        ].join("\n"),
      },
    ];

    const rawContent = await callChatCompletionJson(messages);
    const parsed = priceRangeSchema.parse(JSON.parse(rawContent));

    const minPrice = parsed.minPrice ?? undefined;
    const maxPrice = parsed.maxPrice ?? undefined;

    if (minPrice === undefined && maxPrice === undefined) return null;
    if (minPrice !== undefined && maxPrice !== undefined && minPrice >= maxPrice) {
      return null;
    }

    return { minPrice, maxPrice };
  } catch (error) {
    console.error(
      "[priceRangeInference] Preisspanne konnte nicht ermittelt werden, suche ohne Preisfilter weiter:",
      error,
    );
    return null;
  }
}
