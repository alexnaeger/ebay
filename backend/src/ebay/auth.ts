import { EBAY_ENDPOINTS, EBAY_OAUTH_SCOPE, env } from "../config/env.js";
import type { EbayTokenResponse } from "./types.js";

/**
 * OAuth2 Client-Credentials-Flow (Server-zu-Server), fuer die eBay Browse API.
 * Der Token wird im Prozessspeicher gecacht und kurz vor Ablauf automatisch
 * erneuert, damit nicht bei jedem Suchaufruf ein neuer Token geholt wird.
 */

interface CachedToken {
  accessToken: string;
  /** Unix-Zeitstempel (ms), ab dem der Token als abgelaufen gilt. */
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

/** Sicherheitsabstand, damit der Token nicht mitten in einem Request ablaeuft. */
const EXPIRY_SAFETY_MARGIN_MS = 60_000;

function isTokenValid(token: CachedToken | null): token is CachedToken {
  return token !== null && Date.now() < token.expiresAt - EXPIRY_SAFETY_MARGIN_MS;
}

async function requestNewToken(): Promise<CachedToken> {
  const credentials = Buffer.from(
    `${env.EBAY_CLIENT_ID}:${env.EBAY_CLIENT_SECRET}`,
  ).toString("base64");

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: EBAY_OAUTH_SCOPE,
  });

  const response = await fetch(EBAY_ENDPOINTS.oauthTokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${credentials}`,
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `eBay OAuth Token-Anfrage fehlgeschlagen (${response.status} ${response.statusText}): ${errorText}`,
    );
  }

  const data = (await response.json()) as EbayTokenResponse;

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

/**
 * Liefert einen gueltigen Access Token, holt bei Bedarf (Cache leer/abgelaufen)
 * automatisch einen neuen. Parallele Aufrufe teilen sich dieselbe In-Flight-Anfrage,
 * damit bei gleichzeitigen Requests nicht mehrfach Tokens angefragt werden.
 */
let inFlightRequest: Promise<CachedToken> | null = null;

export async function getEbayAccessToken(): Promise<string> {
  if (isTokenValid(cachedToken)) {
    return cachedToken.accessToken;
  }

  if (!inFlightRequest) {
    inFlightRequest = requestNewToken().finally(() => {
      inFlightRequest = null;
    });
  }

  cachedToken = await inFlightRequest;
  return cachedToken.accessToken;
}

/** Nur fuer Tests/Diagnose: erzwingt beim naechsten Aufruf einen neuen Token. */
export function invalidateEbayTokenCache(): void {
  cachedToken = null;
}
