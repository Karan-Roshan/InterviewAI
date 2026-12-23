import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { config } from "../config.js";

// Talks to Google Gemini.

const client = config.geminiApiKey
  ? new GoogleGenAI({
      apiKey: config.geminiApiKey,
      // Wait up to 90 s; the SDK retries by itself.
      httpOptions: { timeout: 90_000, retryOptions: { attempts: 4 } },
    })
  : null;

// Calls one Gemini model and returns its raw text reply.
async function callModel(model, system, content, schema, fast) {
  // Gemini needs the expected JSON shape as a "JSON Schema"; zod can produce one.
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema);
  const response = await client.models.generateContent({
    model,
    contents: content,
    config: {
      systemInstruction: system,
      responseMimeType: "application/json", // reply with JSON only
      responseJsonSchema: jsonSchema, // ...in exactly this shape
      maxOutputTokens: 8192,
      ...(fast && { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }), // think less on small tasks
    },
  });

  const finish = response.candidates?.[0]?.finishReason;
  if (response.promptFeedback?.blockReason || finish === "SAFETY") {
    throw new Error("The AI declined to answer this request.");
  }
  if (finish === "MAX_TOKENS") throw new Error("The AI's reply was cut off.");
  return response.text;
}

// Turns Gemini's error codes into messages a user can understand.
function friendlyError(err) {
  if (!(err instanceof ApiError)) return err;
  if (err.status === 401 || err.status === 403 || /api key/i.test(err.message)) {
    return new Error("The AI service rejected the server's API key.");
  }
  if (err.status === 429) return new Error("The AI service's free-tier limit was reached. Retry in a minute.");
  if (err.status === 503) return new Error("The AI service is overloaded right now. Retry in a minute.");
  return err;
}

// Asks Gemini for JSON; uses the lighter model if the main one is busy.
export async function askGemini({ system, content, schema, fast = false }) {
  const models = fast ? [config.geminiFastModel] : [config.geminiModel, config.geminiFastModel];

  let text;
  for (let i = 0; i < models.length; i++) {
    try {
      text = await callModel(models[i], system, content, schema, fast);
      break; // success
    } catch (err) {
      const busy = err instanceof ApiError && (err.status === 429 || err.status === 503);
      const isLastModel = i === models.length - 1;
      if (busy && !isLastModel) {
        console.warn(`[gemini] ${models[i]} is busy (${err.status}), trying ${models[i + 1]}`);
        continue;
      }
      throw friendlyError(err);
    }
  }

  // Parse the JSON and make sure it has the shape we asked for.
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("The AI replied with something that isn't valid JSON.");
  }
  const result = schema.safeParse(data);
  if (!result.success) throw new Error("The AI's reply didn't have the expected format.");
  return result.data;
}
