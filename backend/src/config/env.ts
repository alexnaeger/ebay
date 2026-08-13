import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  EBAY_ENV: z.enum(["PRODUCTION", "SANDBOX"]).default("PRODUCTION"),
  EBAY_CLIENT_ID: z.string().min(1, "EBAY_CLIENT_ID fehlt (.env)"),
  EBAY_CLIENT_SECRET: z.string().min(1, "EBAY_CLIENT_SECRET fehlt (.env)"),
  EBAY_MARKETPLACE_ID: z.string().default("EBAY_DE"),

  EPN_CAMPAIGN_ID: z.string().min(1, "EPN_CAMPAIGN_ID fehlt (.env)"),
  EPN_CUSTOM_ID: z.string().optional(),

  PORT: z.coerce.number().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),

  SEARCH_CACHE_TTL_SECONDS: z.coerce.number().default(900),

  LLM_API_KEY: z.string().optional(),
  LLM_MODEL: z.string().default("gpt-4o-mini"),
  LLM_BASE_URL: z.string().default("https://api.openai.com/v1"),
  // Wie viele Rohtreffer maximal an das LLM gesendet werden (Tokenkosten begrenzen).
  LLM_MAX_INPUT_ITEMS: z.coerce.number().int().min(1).max(100).default(25),
  // Wie viele kuratierte Empfehlungen dem Nutzer maximal angezeigt werden.
  LLM_MAX_RESULTS: z.coerce.number().int().min(1).max(50).default(10),
  LLM_TIMEOUT_MS: z.coerce.number().int().min(1000).default(20_000),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(
      `Ungueltige/fehlende Umgebungsvariablen:\n${issues}\n\nSiehe .env.example fuer die vollstaendige Liste.`,
    );
  }
  return parsed.data;
}

export const env = loadEnv();

/** eBay-Endpunkte je nach Environment (Production vs. Sandbox). */
export const EBAY_ENDPOINTS = {
  oauthTokenUrl:
    env.EBAY_ENV === "PRODUCTION"
      ? "https://api.ebay.com/identity/v1/oauth2/token"
      : "https://api.sandbox.ebay.com/identity/v1/oauth2/token",
  browseSearchUrl:
    env.EBAY_ENV === "PRODUCTION"
      ? "https://api.ebay.com/buy/browse/v1/item_summary/search"
      : "https://api.sandbox.ebay.com/buy/browse/v1/item_summary/search",
} as const;

/** Scope fuer den Client-Credentials-Flow der Browse API (read-only, public data). */
export const EBAY_OAUTH_SCOPE =
  "https://api.ebay.com/oauth/api_scope";
