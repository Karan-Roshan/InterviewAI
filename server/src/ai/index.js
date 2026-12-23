import { config } from "../config.js";
import { askClaude } from "./claude.js";
import { askGemini } from "./gemini.js";

// Picks which AI to use; the rest of the app just calls askAI().

// "gemini", "claude", or null when no API key is set.
export function getAIProvider() {
  if (config.aiProvider === "gemini") return config.geminiApiKey ? "gemini" : null;
  if (config.aiProvider === "claude") return config.anthropicApiKey ? "claude" : null;
  if (config.geminiApiKey) return "gemini"; // free tier, so it's the default
  if (config.anthropicApiKey) return "claude";
  return null;
}

// The model name shown in the report, e.g. "gemini-3.5-flash".
export function getAIModelName() {
  const provider = getAIProvider();
  if (provider === "gemini") return config.geminiModel;
  if (provider === "claude") return config.anthropicModel;
  return null;
}

// Asks the chosen AI (Gemini or Claude) and returns its JSON reply.
export async function askAI({ system, content, schema, fast = false }) {
  const provider = getAIProvider();
  if (provider === "gemini") return askGemini({ system, content, schema, fast });
  if (provider === "claude") return askClaude({ system, content, schema });
  throw new Error("No AI is configured. Set GEMINI_API_KEY or ANTHROPIC_API_KEY in .env.");
}
