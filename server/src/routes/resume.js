// Resume route: upload a resume and get back the skills found in it.
import express, { Router } from "express";
import { MAX_RESUME_BYTES } from "../resume/extractText.js";
import { analyzeResume } from "../resume/resumeService.js";

// Mounted at /api/resume in app.js.
export const resumeRouter = Router();

// POST /api/resume/extract: the body is the resume file; it is never saved.
resumeRouter.post(
  "/extract",
  express.raw({ type: () => true, limit: MAX_RESUME_BYTES }), // read the body as raw bytes (a Buffer)
  async (req, res) => {
    const file = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    res.json(await analyzeResume(file));
  },
);
