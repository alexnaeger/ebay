# Backend – eBay-API-Layer + KI-Ranking (Baustein 1 + 2)

Kapselt die eBay Browse API (Auth, Suche), Affiliate-Link-Generierung (ePN),
ein LLM-basiertes Ranking/Filtering der Treffer sowie eine Cache-Schicht zur
Schonung von Rate Limit und LLM-Kosten.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# .env ausfuellen: EBAY_CLIENT_ID, EBAY_CLIENT_SECRET, EPN_CAMPAIGN_ID, ...
npm run dev      # Dev-Server mit Hot-Reload (tsx watch)
# oder
npm run build && npm start   # Production-Build
```

Server läuft auf `http://localhost:4000` (konfigurierbar via `PORT`).

> Hinweis: In manchen Sandbox-/Container-Umgebungen kann `tsx watch` beim
> Aufbau seines IPC-Kanals scheitern (`EPERM` beim Listen auf einem Unix-Socket).
> In dem Fall `npm run build && npm start` nutzen.

## Umgebungsvariablen

Siehe `.env.example` für die vollständige, kommentierte Liste. Wichtig:

- `EBAY_CLIENT_ID` / `EBAY_CLIENT_SECRET`: aus dem eBay Developer Portal
  (Application Keys), niemals im Frontend verwenden.
- `EPN_CAMPAIGN_ID`: Campaign ID aus dem eBay-Partner-Network-Konto, ohne die
  keine Provisionen zugeordnet werden können.
- `EBAY_ENV`: `PRODUCTION` oder `SANDBOX` – steuert automatisch die
  verwendeten eBay-Endpunkte.

## Endpunkte

### `GET /health`

Einfacher Liveness-Check.

### `GET /api/search`

Query-Parameter:

| Parameter          | Typ     | Beschreibung                                            |
| ------------------ | ------- | -------------------------------------------------------- |
| `q`                 | string  | Suchbegriff (Pflicht)                                    |
| `categoryIds`       | string  | eBay-Kategorie-ID(s)                                     |
| `minPrice`/`maxPrice` | number | Preisspanne (EUR)                                        |
| `condition`         | enum    | `NEW` \| `USED` \| `REFURBISHED` \| `ALL`                 |
| `freeShippingOnly`  | boolean | Nur Angebote mit kostenlosem Versand                      |
| `sort`              | enum    | `price` \| `-price` \| `newlyListed` \| `endingSoonest` … |
| `limit`/`offset`    | number  | Pagination                                                |

Antwort: `{ query, total, fromCache, items: RankedItem[] }`. `items` ist eine
**kuratierte Teilmenge** (max. `LLM_MAX_RESULTS`, standardmäßig 10) der
Rohtreffer, nicht die volle Trefferliste. Jedes Item enthält:

- `affiliateUrl`: fertiger eBay-Partner-Network-Link
- `aiScore` (0–100): KI- bzw. Heuristik-Bewertung des Gesamtwerts
- `aiReasoning`: kurze, laienverständliche Begründung auf Deutsch

## Architektur dieses Layers

```
routes/search.ts
  → cache/searchCache.ts     (Cache-Hit auf FERTIGES Ergebnis? sonst weiter)
  → ebay/auth.ts             (OAuth2 Client-Credentials, Token-Cache)
  → ebay/browseApi.ts        (item_summary/search)
  → ebay/affiliateLink.ts    (itemWebUrl → ePN-Link)
  → ranking/aiRanker.ts      (LLM bewertet/filtert/rankt; Fallback: Heuristik)
      ├─ ranking/prompt.ts       (Prompt-Aufbau, kompakte Item-Daten)
      ├─ ranking/llmClient.ts    (OpenAI-kompatibler Chat-Completions-Call)
      └─ ranking/heuristicRanker.ts (regelbasierter Fallback ohne LLM)
  → cache/searchCache.ts     (fertiges, gerangtes Ergebnis cachen)
```

Der Cache speichert das **fertige, gerankte** Ergebnis (nicht die eBay-Rohdaten),
damit identische Suchanfragen weder erneut die Browse API noch das LLM belasten.

## KI-Ranking im Detail (`src/ranking`)

- Es werden maximal `LLM_MAX_INPUT_ITEMS` Rohtreffer an das LLM geschickt
  (Tokenkosten-Begrenzung), reduziert auf die entscheidungsrelevanten Felder
  (Preis, Versandkosten, Zustand, Verkäuferbewertung).
- Das LLM antwortet im JSON-Modus mit einer Liste `{ itemId, score, reasoning }`,
  validiert per Zod-Schema.
- **Ohne `LLM_API_KEY`** oder wenn der LLM-Call/die Antwort fehlschlägt, greift
  automatisch `heuristicRanker.ts` (gewichtete Formel aus Preis/Versand/
  Verkäuferbewertung) – die Suche bleibt so immer funktionsfähig.
- `LLM_BASE_URL` ist konfigurierbar, damit auch Azure OpenAI, OpenRouter o.ä.
  OpenAI-kompatible Endpunkte genutzt werden können.

## Nächster Baustein

**Frontend-Feinschliff**: KI-Score/-Begründung sind bereits an Navbar/Search-/
Detailseite angebunden (siehe `frontend/`). Sinnvolle nächste Schritte wären
z.B. ein Redis-Cache für Mehrinstanz-Betrieb oder Streaming der LLM-Antwort.
