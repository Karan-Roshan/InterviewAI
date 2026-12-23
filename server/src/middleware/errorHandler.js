import { z } from "zod";
import { AppError } from "../utils/errors.js";

// Sends every error to the browser as JSON: { error: { message } }.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Errors we threw on purpose.
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { message: err.message } });
  }

  // The request body didn't pass validation (see validation.js).
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: { message: err.issues[0]?.message || "Invalid request." } });
  }

  // The request body wasn't valid JSON.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Request body must be valid JSON." } });
  }

  // The uploaded file / request body was too big.
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: { message: "That file is too large. The limit is 2 MB." } });
  }

  // Unknown error: log it and show a simple message.
  console.error("[api] unexpected error:", err);
  res.status(500).json({ error: { message: "Something went wrong. Please try again." } });
}
