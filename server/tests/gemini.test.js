import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

// Use a fake Gemini so the test needs no internet.
vi.hoisted(() => {
  process.env.GEMINI_API_KEY = "test-key";
  process.env.GEMINI_MODEL = "main-model";
  process.env.GEMINI_FAST_MODEL = "lite-model";
});
const generateContent = vi.fn();
vi.mock("@google/genai", () => {
  class ApiError extends Error {
    constructor({ message, status }) {
      super(message);
      this.status = status;
    }
  }
  class GoogleGenAI {
    models = { generateContent: (...args) => generateContent(...args) };
  }
  return { ApiError, GoogleGenAI, ThinkingLevel: { LOW: "LOW" } };
});

const { ApiError } = await import("@google/genai");
const { askGemini } = await import("../src/ai/gemini.js");

const schema = z.object({ score: z.number() });
const reply = (data, finishReason = "STOP") => ({ text: JSON.stringify(data), candidates: [{ finishReason }] });
const ask = (extra = {}) => askGemini({ system: "Grade it", content: "<answer>hi</answer>", schema, ...extra });

describe("askGemini", () => {
  it("asks for JSON in the right shape and returns the parsed reply", async () => {
    generateContent.mockReset().mockResolvedValue(reply({ score: 7 }));
    expect(await ask()).toEqual({ score: 7 });
    const request = generateContent.mock.calls[0][0];
    expect(request.model).toBe("main-model");
    expect(request.config.responseMimeType).toBe("application/json");
    expect(request.config.responseJsonSchema.required).toEqual(["score"]);
  });

  it("uses the lighter model for small tasks", async () => {
    generateContent.mockReset().mockResolvedValue(reply({ score: 7 }));
    await ask({ fast: true });
    expect(generateContent.mock.calls[0][0].model).toBe("lite-model");
  });

  it("rejects replies that aren't JSON, are cut off, or have the wrong shape", async () => {
    generateContent.mockReset().mockResolvedValue({ text: "not json", candidates: [{}] });
    await expect(ask()).rejects.toThrow(/valid JSON/);
    generateContent.mockResolvedValue(reply({ score: 7 }, "MAX_TOKENS"));
    await expect(ask()).rejects.toThrow(/cut off/);
    generateContent.mockResolvedValue(reply({ wrong: true }));
    await expect(ask()).rejects.toThrow(/expected format/);
  });

  it("tries the lighter model when the main model is overloaded", async () => {
    generateContent
      .mockReset()
      .mockRejectedValueOnce(new ApiError({ message: "overloaded", status: 503 }))
      .mockResolvedValueOnce(reply({ score: 5 }));
    expect(await ask()).toEqual({ score: 5 });
    expect(generateContent.mock.calls.map((call) => call[0].model)).toEqual(["main-model", "lite-model"]);
  });

  it("explains a bad API key and doesn't retry other errors", async () => {
    generateContent.mockReset().mockRejectedValue(new ApiError({ message: "bad key", status: 401 }));
    await expect(ask()).rejects.toThrow(/rejected the server's API key/);
    expect(generateContent).toHaveBeenCalledTimes(1);
  });
});
