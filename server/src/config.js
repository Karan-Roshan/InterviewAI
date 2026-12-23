// All settings, read from the .env file (API keys stay on the server).

export const config = {
  port: Number(process.env.PORT) || 3001,
  isProduction: process.env.NODE_ENV === "production",

  // MongoDB
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/mock_interview",
  mongoDbName: process.env.MONGODB_DB || "mock_interview",

  // Which AI to use: "gemini", "claude", or empty = any with a key.
  aiProvider: (process.env.EVALUATOR_PROVIDER || "").toLowerCase(),

  // Google Gemini
  geminiApiKey: process.env.GEMINI_API_KEY || null,
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash",
  geminiFastModel: process.env.GEMINI_FAST_MODEL || "gemini-3.5-flash-lite", // quicker, used for small tasks

  // Anthropic Claude
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || null,
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
  evaluationEffort: process.env.EVALUATION_EFFORT || "medium", // low | medium | high

  // Set AI_QUESTIONS=off to use only the built-in question bank.
  aiQuestions: (process.env.AI_QUESTIONS || "on").toLowerCase() !== "off",
};
