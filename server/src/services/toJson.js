import { getQuestionList } from "../models/Assessment.js";

// Turns a database document into the JSON the browser needs.

// Date → "2026-12-23T10:00:00.000Z" (or null).
const toISO = (date) => (date ? new Date(date).toISOString() : null);

// The chosen topics plus the resume skills chosen as topics.
const allTopics = (a) => [...(a.topics || []), ...(a.skillTopics || [])];

// Everything the interview page needs: settings, progress and every question.
export function toSessionJson(interview) {
  const a = interview.assessment;
  const t = interview.timeline;
  return {
    id: String(interview._id),
    role: a.role,
    topics: allTopics(a),
    difficulty: a.difficulty,
    questionCount: a.questionCount,
    skills: a.skills || [],
    skillTopics: a.skillTopics || [],
    questionSource: a.questionSource,
    status: a.status,
    currentPosition: a.currentPosition,
    createdAt: toISO(t.createdAt),
    startedAt: toISO(t.startedAt),
    endedAt: toISO(t.endedAt),
    questions: getQuestionList(interview).map(({ question, answer }) => ({
      position: question.number - 1,
      text: question.text,
      category: question.category,
      topic: question.topic,
      difficulty: question.difficulty,
      status: question.status,
      answer: answer ? { transcript: answer.transcript, isPartial: answer.isPartial } : null,
    })),
  };
}

// One row in the history list.
export function toSummaryJson(interview) {
  const a = interview.assessment;
  return {
    id: String(interview._id),
    role: a.role,
    topics: allTopics(a),
    difficulty: a.difficulty,
    questionCount: a.questionCount,
    status: a.status,
    createdAt: toISO(interview.timeline.createdAt),
    answeredCount: getQuestionList(interview).filter((e) => e.question.status === "answered").length,
    overallScore: interview.report?.overallScore ?? null,
  };
}

// JSON for the report page.
export function toReportJson(interview) {
  const a = interview.assessment;
  const r = interview.report;
  return {
    sessionId: String(interview._id),
    status: a.status,
    role: a.role,
    topics: allTopics(a),
    difficulty: a.difficulty,
    startedAt: toISO(interview.timeline.startedAt),
    endedAt: toISO(interview.timeline.endedAt),
    evaluationError: a.evaluationError,
    overall: r
      ? {
          score: r.overallScore,
          summary: r.summary,
          strengths: r.strengths,
          improvements: r.improvements,
          scoredCount: r.scoredCount,
          notEvaluableCount: r.notEvaluableCount,
          failedCount: r.failedCount,
          criteriaAverages: r.criteriaAverages || {},
          model: r.model,
        }
      : null,
    items: getQuestionList(interview).map(({ question, answer, evaluation: e }) => ({
      position: question.number - 1,
      question: question.text,
      topic: question.topic,
      category: question.category,
      difficulty: question.difficulty,
      status: question.status,
      transcript: answer?.transcript ?? null,
      isPartial: answer?.isPartial ?? false,
      evaluation: e
        ? {
            status: e.status,
            scores: e.scores,
            overallScore: e.overallScore,
            feedback: e.feedback,
            strengths: e.strengths,
            improvements: e.improvements,
            idealAnswerPoints: e.idealAnswerPoints,
            reason: e.reason,
          }
        : null,
    })),
  };
}
