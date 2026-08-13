import { Router } from "express";
import { z } from "zod";
import { searchEbayItems } from "../ebay/browseApi.js";
import { enrichItemsWithAffiliateLinks } from "../ebay/affiliateLink.js";
import { getCachedSearch, setCachedSearch } from "../cache/searchCache.js";
import { rankItems } from "../ranking/aiRanker.js";
import { filterOutAccessories } from "../ranking/accessoryFilter.js";
import { inferRealisticPriceRange } from "../ranking/priceRangeInference.js";
import type { SearchParams } from "../ebay/types.js";

export const searchRouter = Router();

const searchQuerySchema = z.object({
  q: z.string().min(1, "Suchbegriff (q) darf nicht leer sein"),
  categoryIds: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  condition: z.enum(["NEW", "USED", "REFURBISHED", "ALL"]).optional(),
  freeShippingOnly: z.coerce.boolean().optional(),
  sort: z
    .enum(["price", "-price", "newlyListed", "distance", "endingSoonest"])
    .optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

searchRouter.get("/search", async (req, res) => {
  const parsed = searchQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Ungueltige Suchparameter",
      details: parsed.error.flatten(),
    });
  }

  const { q, ...rest } = parsed.data;
  const params: SearchParams = { query: q, ...rest };

  try {
    const cached = getCachedSearch(params);
    if (cached) {
      return res.json({
        query: q,
        total: cached.total,
        fromCache: true,
        items: cached.items,
        appliedPriceRange: cached.appliedPriceRange,
      });
    }

    // Wenn der Nutzer selbst keinen Preisfilter gesetzt hat, laesst die KI
    // eine grosszuegige, realistische Preisspanne schaetzen. Das haelt
    // Zubehoer (z.B. Huellen bei einer "iphone"-Suche) aus den Ergebnissen
    // heraus, ohne die eigentliche Suche stark einzuschraenken. Explizite
    // Nutzerfilter haben immer Vorrang.
    const hasExplicitPriceFilter =
      params.minPrice !== undefined || params.maxPrice !== undefined;
    const inferredPriceRange = hasExplicitPriceFilter
      ? null
      : await inferRealisticPriceRange(q);

    const effectiveParams: SearchParams = inferredPriceRange
      ? { ...params, ...inferredPriceRange }
      : params;

    const raw = await searchEbayItems(effectiveParams);
    const filteredSummaries = filterOutAccessories(q, raw.itemSummaries ?? []);
    const enriched = enrichItemsWithAffiliateLinks(filteredSummaries);
    const ranked = await rankItems(enriched, q);
    const total = raw.total ?? ranked.length;
    const appliedPriceRange = inferredPriceRange ?? undefined;

    setCachedSearch(params, { total, items: ranked, appliedPriceRange });

    res.json({ query: q, total, fromCache: false, items: ranked, appliedPriceRange });
  } catch (error) {
    console.error("[search] Fehler bei der eBay-Suche:", error);
    res.status(502).json({
      error: "Die Suche bei eBay ist fehlgeschlagen. Bitte spaeter erneut versuchen.",
    });
  }
});
