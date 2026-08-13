import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { searchRouter } from "./routes/search.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", searchRouter);

  return app;
}
