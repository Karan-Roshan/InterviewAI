import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { config } from "../config.js";

// Talks to Anthropic Claude (paid API key from https://console.anthropic.com).

const client = config.anthropicApiKey
  ? new Anthropic({ apiKey: config.anthropicApiKey, timeout: 90_000, maxRetries: 2 }) // the SDK retries for us
  : null;

// Asks Claude and returns its JSON reply, already checked against `schema`.
export async function askClaude({ system, content, schema }) {
  let response;
  try {
    response = await client.beta.messages.parse({
      model: config.anthropicModel,
      max_tokens: 16000,
      output_config: {
        effort: config.evaluationEffort, // how hard Claude thinks: low | medium | high
        format: betaZodOutputFormat(schema), // reply in exactly this JSON shape
      },
      // If Claude declines, the API tries a backup model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content }],
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      throw new Error("The AI service rejected the server's API key.");
    }
    throw err; // timeouts, rate limits, server errors (already retried by the SDK)
  }

  if (response.stop_reason === "refusal") throw new Error("The AI declined to answer this request.");
  if (response.stop_reason === "max_tokens") throw new Error("The AI's reply was cut off.");
  if (!response.parsed_output) throw new Error("The AI's reply didn't have the expected format.");
  return response.parsed_output;
}
