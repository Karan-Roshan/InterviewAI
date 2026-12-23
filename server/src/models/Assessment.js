import mongoose from "mongoose";

// One document = one interview.

const { Schema } = mongoose;

// The five 1–10 scores an answer gets.
const scoresSchema = new Schema(
  {
    technicalAccuracy: Number,
    depth: Number,
    clarity: Number,
    relevance: Number,
    communication: Number,
  },
  { _id: false },
);

// What the candidate said.
const answerSchema = new Schema(
  {
    transcript: { type: String, required: true },
    isPartial: { type: Boolean, default: false }, // true = saved when the interview was ended mid-answer
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

// What the AI thought of the answer.
const evaluationSchema = new Schema(
  {
    status: { type: String, required: true }, // scored | not_evaluable | failed
    scores: { type: scoresSchema, default: null },
    overallScore: { type: Number, default: null }, // 0–10
    feedback: { type: String, default: null },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    idealAnswerPoints: { type: [String], default: [] },
    reason: { type: String, default: null }, // why it wasn't scored, if it wasn't
    model: { type: String, default: null },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

// One question_N section: the question, the answer and its evaluation.
const questionEntrySchema = new Schema(
  {
    question: {
      number: { type: Number, required: true }, // 1, 2, 3 … (matches question_N)
      externalId: { type: String, default: null },
      text: { type: String, required: true },
      category: { type: String, required: true },
      topic: { type: String, required: true },
      difficulty: { type: String, required: true },
      status: { type: String, default: "pending" }, // pending | answered | skipped
    },
    answer: { type: answerSchema, default: null },
    evaluation: { type: evaluationSchema, default: null },
  },
  { _id: false },
);

// The overall result of the interview.
const reportSchema = new Schema(
  {
    overallScore: { type: Number, default: null }, // 0–100, null when nothing could be scored
    summary: { type: String, default: null },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    criteriaAverages: { type: scoresSchema, default: () => ({}) },
    scoredCount: { type: Number, default: 0 },
    notEvaluableCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    model: { type: String, default: null },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

// One document = one interview: settings, questions (with answers and scores), report and timestamps.
const assessmentSchema = new Schema(
  {
    assessment: {
      clientId: { type: String, required: true }, // anonymous id of the browser (from a cookie)
      role: { type: String, default: null },
      topics: { type: [String], default: [] },
      skillTopics: { type: [String], default: [] }, // resume skills chosen as topics
      skills: { type: [String], default: [] }, // all skills found in the resume
      difficulty: { type: String, required: true },
      questionCount: { type: Number, required: true },
      context: { type: String, default: null },
      questionSource: { type: String, required: true }, // where the questions came from: "ai", "mock", ...
      status: { type: String, default: "created" },
      currentPosition: { type: Number, default: 0 }, // which question the candidate is on (0 = first)
      evaluationError: { type: String, default: null },
    },
    // Stores question_1, question_2, … by name.
    questions: { type: Map, of: questionEntrySchema, default: () => new Map() },
    report: { type: reportSchema, default: null },
    timeline: {
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
      startedAt: { type: Date, default: null },
      endedAt: { type: Date, default: null },
      evaluatedAt: { type: Date, default: null },
    },
  },
  { collection: "assessments", minimize: false },
);

// Keep timeline.updatedAt current on every save.
assessmentSchema.pre("save", function () {
  this.timeline.updatedAt = new Date();
});

// Makes "list this browser's interviews, newest first" fast.
assessmentSchema.index({ "assessment.clientId": 1, "timeline.createdAt": -1 });

// The model used to read and write interviews in the "assessments" collection.
export const Assessment = mongoose.model("Assessment", assessmentSchema);

// The question entries of an interview as a list, in order (question_1 first).
export function getQuestionList(interview) {
  return [...interview.questions.values()].sort((a, b) => a.question.number - b.question.number);
}

// One question entry by its position (0 = the first question).
export function getQuestionEntry(interview, position) {
  return interview.questions.get(`question_${position + 1}`);
}
