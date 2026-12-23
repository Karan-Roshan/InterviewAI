import { z } from "zod";
import { DIFFICULTIES, MAX_QUESTIONS, MAX_SKILL_TOPICS, MIN_QUESTIONS, TOPIC_IDS } from "./constants.js";

// Checks the data the browser sends (bad data → 400 error).

// Removes duplicates (ignoring upper/lower case).
function unique(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// A skill name, e.g. "Docker" (1–40 characters).
const skillName = z.string().trim().min(1).max(40);

// POST /api/sessions — the interview settings from the setup form.
export const createSessionSchema = z.object({
  role: z.string().trim().max(80).nullish(), // optional, e.g. "Frontend Developer"
  topics: z.array(z.enum(TOPIC_IDS)).default([]),
  skillTopics: z
    .array(skillName)
    .max(MAX_SKILL_TOPICS, `Choose at most ${MAX_SKILL_TOPICS} skills as topics.`)
    .default([]),
  skills: z.array(skillName).max(30).default([]), // skills found in the resume
  difficulty: z.enum(DIFFICULTIES).default("easy"),
  questionCount: z.number().int().min(MIN_QUESTIONS).max(MAX_QUESTIONS).default(5),
});

// Validates the setup form and fills in defaults.
export function parseCreateSession(body) {
  const input = createSessionSchema.parse(body || {});
  input.role = input.role || null;
  input.topics = [...new Set(input.topics)];
  input.skillTopics = unique(input.skillTopics);
  input.skills = unique(input.skills);

  // No topics picked at all → mix questions from every topic.
  if (input.topics.length === 0 && input.skillTopics.length === 0) {
    input.topics = [...TOPIC_IDS];
  }
  return input;
}

// PUT /api/sessions/:id/questions/:position/answer — the candidate's answer.
export const answerSchema = z.object({
  transcript: z.string().max(10_000, "Answer is too long (max 10,000 characters)."),
  isPartial: z.boolean().default(false),
});

// A MongoDB id: 24 hexadecimal characters.
export const sessionIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid interview id.");

// A question position in the URL: 0, 1, 2 …
export const positionSchema = z.coerce.number().int().min(0).max(MAX_QUESTIONS - 1);
