// Builds the Express app: security headers, API routes, the built React site and error handling.
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAIProvider } from "./ai/index.js";
import { clientId } from "./middleware/clientId.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { resumeRouter } from "./routes/resume.js";
import { sessionsRouter } from "./routes/sessions.js";

// Folder of the built React app.
const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_BUILD = path.resolve(here, "../../client/dist");

// Creates the app; index.js starts it and tests can use it without a real port.
export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // we run behind Render/Railway's proxy, so secure cookies work

  // Adds safe HTTP security headers.
  app.use(helmet({ contentSecurityPolicy: { directives: { "media-src": ["'self'", "blob:"] } } }));
  app.use(express.json({ limit: "100kb" })); // read JSON request bodies into req.body
  app.use(cookieParser()); // read cookies into req.cookies

  // GET /api/health: is the server up and connected to the database?
  app.get("/api/health", (req, res) => {
    const dbUp = mongoose.connection.readyState === 1;
    res.status(dbUp ? 200 : 503).json({ ok: dbUp, db: dbUp ? "up" : "down", evaluator: getAIProvider() || "not_configured" });
  });
  app.use("/api/resume", resumeRouter);
  app.use("/api/sessions", clientId, sessionsRouter);
  app.use("/api", (req, res) => {
    res.status(404).json({ error: { message: `No API route for ${req.method} ${req.path}` } });
  });

  // ---- React app ----
  if (fs.existsSync(CLIENT_BUILD)) {
    app.use(express.static(CLIENT_BUILD));
    // Other pages are handled by React, so send index.html.
    app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(CLIENT_BUILD, "index.html")));
  }

  app.use(errorHandler); // must be added last
  return app;
}
