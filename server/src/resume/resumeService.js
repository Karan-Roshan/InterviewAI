import { askAI, getAIProvider } from "../ai/index.js";
import { RESUME_SKILLS_SYSTEM_PROMPT, ResumeSkillsSchema, buildResumeContent } from "../ai/prompts.js";
import { withTimeout } from "../utils/withTimeout.js";
import { extractResumeText } from "./extractText.js";
import { findSkillsByKeywords } from "./keywordSkills.js";

const AI_TIMEOUT_MS = 25_000;

// Trims each skill, removes duplicates (ignoring case) and keeps at most 20.
function tidySkills(skills) {
  const result = [];
  for (const raw of skills) {
    const skill = String(raw).trim().slice(0, 40);
    const isDuplicate = result.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (skill && !isDuplicate) result.push(skill);
  }
  return result.slice(0, 20);
}

// Reads a resume and returns its skills (AI first, keyword search as backup).
export async function analyzeResume(fileBuffer) {
  const { type, text } = await extractResumeText(fileBuffer);

  if (getAIProvider()) {
    try {
      const result = await withTimeout(
        askAI({
          system: RESUME_SKILLS_SYSTEM_PROMPT,
          content: buildResumeContent(text),
          schema: ResumeSkillsSchema,
          fast: true,
        }),
        AI_TIMEOUT_MS,
      );
      const skills = tidySkills(result.skills);
      if (skills.length > 0) {
        return {
          fileType: type,
          source: "ai",
          skills,
          topics: [...new Set(result.topics)],
          suggestedRole: result.suggestedRole?.trim().slice(0, 80) || null,
          suggestedDifficulty: result.suggestedDifficulty,
        };
      }
    } catch (err) {
      console.warn("[resume] AI failed, using keyword search instead:", err.message);
    }
  }

  const found = findSkillsByKeywords(text);
  return {
    fileType: type,
    source: "keywords",
    skills: tidySkills(found.skills),
    topics: found.topics,
    suggestedRole: null,
    suggestedDifficulty: null,
  };
}
