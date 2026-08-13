import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { pruneExpiredCacheEntries } from "./cache/searchCache.js";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`eBay Preisvergleich Backend laeuft auf http://localhost:${env.PORT}`);
});

// Alle 10 Minuten abgelaufene Cache-Eintraege entfernen, damit der
// In-Memory-Cache nicht unbegrenzt waechst.
setInterval(pruneExpiredCacheEntries, 10 * 60 * 1000).unref();
