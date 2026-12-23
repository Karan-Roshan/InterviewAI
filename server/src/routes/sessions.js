import { Router } from "express";
import { answerSchema, parseCreateSession, positionSchema, sessionIdSchema } from "../validation.js";
import * as sessions from "../services/sessionService.js";
import { getReport, startEvaluation } from "../services/evaluationService.js";

// All /api/sessions URLs (a "session" is one interview).

export const sessionsRouter = Router();

// Read and check the :id and :position parts of the URL.
const getId = (req) => sessionIdSchema.parse(req.params.id);
// Reads and checks the question number from the URL (e.g. /questions/2/answer).
const getPosition = (req) => positionSchema.parse(req.params.position);

// GET /api/sessions — this browser's interview history.
sessionsRouter.get("/", async (req, res) => {
  res.json(await sessions.listInterviews(req.clientId));
});

// POST /api/sessions — create a new interview from the setup form.
sessionsRouter.post("/", async (req, res) => {
  const input = parseCreateSession(req.body);
  res.status(201).json(await sessions.createInterview(req.clientId, input));
});

// GET /api/sessions/:id — one interview with all its questions and answers.
sessionsRouter.get("/:id", async (req, res) => {
  res.json(await sessions.getInterview(req.clientId, getId(req)));
});

// POST /api/sessions/:id/start — the candidate pressed "Begin interview".
sessionsRouter.post("/:id/start", async (req, res) => {
  res.json(await sessions.startInterview(req.clientId, getId(req)));
});

// PUT /api/sessions/:id/questions/:position/answer — save an answer.
sessionsRouter.put("/:id/questions/:position/answer", async (req, res) => {
  const answer = answerSchema.parse(req.body || {});
  res.json(await sessions.submitAnswer(req.clientId, getId(req), getPosition(req), answer));
});

// POST /api/sessions/:id/questions/:position/skip — skip a question.
sessionsRouter.post("/:id/questions/:position/skip", async (req, res) => {
  res.json(await sessions.skipQuestion(req.clientId, getId(req), getPosition(req)));
});

// POST /api/sessions/:id/end — end the interview and start the evaluation.
sessionsRouter.post("/:id/end", async (req, res) => {
  const id = getId(req);
  await sessions.endInterview(req.clientId, id);
  res.json(await startEvaluation(req.clientId, id));
});

// POST /api/sessions/:id/evaluate — start scoring again.
sessionsRouter.post("/:id/evaluate", async (req, res) => {
  const retry = req.query.retry === "1";
  res.status(202).json(await startEvaluation(req.clientId, getId(req), { retry }));
});

// GET /api/sessions/:id/report — get the report.
sessionsRouter.get("/:id/report", async (req, res) => {
  res.json(await getReport(req.clientId, getId(req)));
});
