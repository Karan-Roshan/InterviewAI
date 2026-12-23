import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Replace the real AI with a fake one.
vi.mock("../src/ai/index.js", () => ({
  getAIProvider: vi.fn(() => "gemini"),
  askAI: vi.fn(),
}));

const { askAI, getAIProvider } = await import("../src/ai/index.js");
const { detectType, extractResumeText } = await import("../src/resume/extractText.js");
const { findSkillsByKeywords, topicsForSkills } = await import("../src/resume/keywordSkills.js");
const { analyzeResume } = await import("../src/resume/resumeService.js");

const sample = (ext) => readFileSync(new URL(`../../samples/sample-resume.${ext}`, import.meta.url));

beforeEach(() => {
  vi.mocked(askAI).mockReset();
  vi.mocked(getAIProvider).mockReturnValue("gemini");
});

describe("reading resume files", () => {
  it.each(["pdf", "docx", "txt"])("reads the sample %s resume", async (ext) => {
    const { type, text } = await extractResumeText(sample(ext));
    expect(type).toBe(ext);
    expect(text).toContain("PostgreSQL");
  });

  it("detects the file type from its content, not its name", () => {
    expect(detectType(Buffer.from("%PDF-1.7 ..."))).toBe("pdf");
    expect(detectType(Buffer.from([0x50, 0x4b, 0x03, 0x04, 1, 2]))).toBe("docx");
    expect(detectType(Buffer.from("Plain text résumé"))).toBe("txt");
    expect(detectType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]))).toBeNull(); // a PNG image
  });

  it("rejects unsupported, empty and almost-empty files with a helpful message", async () => {
    await expect(extractResumeText(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]))).rejects.toMatchObject({ status: 415 });
    await expect(extractResumeText(Buffer.alloc(0))).rejects.toMatchObject({ status: 422 });
    await expect(extractResumeText(Buffer.from("hi"))).rejects.toMatchObject({ status: 422 });
    await expect(extractResumeText(Buffer.from("%PDF-1.4 not really a pdf"))).rejects.toMatchObject({ status: 422 });
  });
});

describe("keyword skill search", () => {
  it("finds skills and their interview topics", () => {
    const found = findSkillsByKeywords("Built REST APIs with Node.js and Express, stored data in PostgreSQL, deployed with Docker.");
    expect(found.skills).toEqual(expect.arrayContaining(["Node.js", "Express", "PostgreSQL", "Docker"]));
    expect(found.topics).toEqual(expect.arrayContaining(["nodejs", "sql", "system-design"]));
  });

  it("matches whole words only", () => {
    expect(findSkillsByKeywords("I write JavaScript").skills).not.toContain("Java");
    expect(findSkillsByKeywords("express my ideas clearly").skills).not.toContain("Express");
  });

  it("maps skill names to standard topics", () => {
    expect(topicsForSkills(["Docker", "PostgreSQL", "Figma"])).toEqual(["system-design", "sql"]);
  });
});

describe("analyzeResume", () => {
  it("uses the AI's answer, removing duplicate skills", async () => {
    vi.mocked(askAI).mockResolvedValue({
      skills: ["React", "react", " Node.js "],
      topics: ["react", "nodejs", "react"],
      suggestedRole: "Full Stack Developer",
      suggestedDifficulty: "easy",
    });
    const result = await analyzeResume(sample("txt"));
    expect(result).toMatchObject({
      source: "ai",
      skills: ["React", "Node.js"],
      topics: ["react", "nodejs"],
      suggestedRole: "Full Stack Developer",
      suggestedDifficulty: "easy",
    });
  });

  it("falls back to keyword search when the AI fails or isn't configured", async () => {
    vi.mocked(askAI).mockRejectedValue(new Error("AI is down"));
    expect((await analyzeResume(sample("txt"))).source).toBe("keywords");

    vi.mocked(getAIProvider).mockReturnValue(null);
    const result = await analyzeResume(sample("txt"));
    expect(result.source).toBe("keywords");
    expect(result.skills).toContain("React");
    expect(result.skills.length).toBeLessThanOrEqual(20); // capped at 20
  });
});
