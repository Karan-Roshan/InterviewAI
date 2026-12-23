// All calls to our server; each returns JSON or throws an error with a message.

async function request(path, method = "GET", body) {
  const options = { method, headers: {} };

  if (body instanceof File) {
    // A resume file is sent as raw bytes.
    options.headers["Content-Type"] = "application/octet-stream";
    options.body = body;
  } else if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error("Can't reach the server. Check your internet connection.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // The server sends errors as { error: { message } }.
    throw new Error(data?.error?.message || `Request failed (${res.status}).`);
  }
  return data;
}

// Every server call the app makes, one function per API route.
export const api = {
  listSessions: () => request("/api/sessions"),
  createSession: (settings) => request("/api/sessions", "POST", settings),
  extractResume: (file) => request("/api/resume/extract", "POST", file),

  getSession: (id) => request(`/api/sessions/${id}`),
  startSession: (id) => request(`/api/sessions/${id}/start`, "POST"),
  submitAnswer: (id, position, answer) => request(`/api/sessions/${id}/questions/${position}/answer`, "PUT", answer),
  skipQuestion: (id, position) => request(`/api/sessions/${id}/questions/${position}/skip`, "POST"),
  endSession: (id) => request(`/api/sessions/${id}/end`, "POST"),

  evaluate: (id, retry = false) => request(`/api/sessions/${id}/evaluate${retry ? "?retry=1" : ""}`, "POST"),
  getReport: (id) => request(`/api/sessions/${id}/report`),
};
