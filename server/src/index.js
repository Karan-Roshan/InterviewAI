import mongoose from "mongoose";
import { getAIModelName, getAIProvider } from "./ai/index.js";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { resetUnfinishedEvaluations } from "./services/evaluationService.js";

// Starts the server: connect to MongoDB, then listen for requests.

async function start() {
  await mongoose.connect(config.mongoUri, { dbName: config.mongoDbName, serverSelectionTimeoutMS: 5000 });
  console.log(`[db] connected to MongoDB (database: ${mongoose.connection.name})`);

  await resetUnfinishedEvaluations();

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[server] listening on http://localhost:${config.port}`);
    if (getAIProvider()) console.log(`[server] AI: ${getAIProvider()} (${getAIModelName()})`);
    else console.warn("[server] no GEMINI_API_KEY or ANTHROPIC_API_KEY set — answers won't be evaluated");
  });
}

start().catch((err) => {
  console.error("[server] failed to start:", err.message);
  process.exit(1);
});
