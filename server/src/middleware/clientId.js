import { randomUUID } from "node:crypto";

const COOKIE_NAME = "mi_client";
const ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

// No login: each browser gets a random id in a cookie (req.clientId).
export function clientId(req, res, next) {
  let id = req.cookies[COOKIE_NAME];

  // First visit (or a broken cookie): create a new id and save it in the cookie.
  if (!id || id.length !== 36) {
    id = randomUUID();
    res.cookie(COOKIE_NAME, id, {
      httpOnly: true, // JavaScript in the page can't read it
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production", // HTTPS only when deployed
      maxAge: ONE_YEAR,
    });
  }

  req.clientId = id;
  next();
}
