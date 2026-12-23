// Runs one whole interview against a running server: npm run test:smoke

const BASE = process.env.BASE_URL || "http://localhost:3001";
let cookie = ""; // the browser id cookie, like a real browser keeps it
let failures = 0;

// Sends a request to the API and returns { status, data }.
async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json", ...(cookie && { cookie }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  return { status: res.status, data: await res.json().catch(() => null) };
}

// Prints ✓ or ✗ for one check.
function check(name, ok, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

const ANSWER =
  "I would explain the core idea first, then give a concrete example from a project, and finish with the trade-offs and when I would choose a different approach.";

// 1. Health
const health = await call("GET", "/api/health");
check("server is up and connected to MongoDB", health.status === 200, JSON.stringify(health.data));

// 2. Create an interview
let r = await call("POST", "/api/sessions", { topics: ["javascript"], difficulty: "easy", questionCount: 3 });
check("create interview", r.status === 201 && r.data.questions.length === 3, `questions from: ${r.data?.questionSource}`);
const id = r.data.id;

// 3. Invalid input is rejected
r = await call("POST", "/api/sessions", { topics: ["cooking"] });
check("unknown topic is rejected", r.status === 400);

// 4. Start, answer, skip
r = await call("POST", `/api/sessions/${id}/start`);
check("start interview", r.status === 200 && r.data.status === "in_progress");

r = await call("PUT", `/api/sessions/${id}/questions/0/answer`, { transcript: ANSWER });
check("answer question 1", r.status === 200 && r.data.currentPosition === 1);

r = await call("PUT", `/api/sessions/${id}/questions/0/answer`, { transcript: ANSWER });
check("sending the same answer twice is harmless", r.status === 200 && r.data.currentPosition === 1);

r = await call("PUT", `/api/sessions/${id}/questions/1/answer`, { transcript: "   " });
check("empty answer is rejected", r.status === 422);

r = await call("POST", `/api/sessions/${id}/questions/1/skip`);
check("skip question 2", r.status === 200 && r.data.questions[1].status === "skipped");

// 5. Another browser can't see this interview
const myCookie = cookie;
cookie = "";
r = await call("GET", `/api/sessions/${id}`);
check("another browser gets 404", r.status === 404);
cookie = myCookie;

// 6. End (question 3 is still unanswered → skipped) and wait for the report
r = await call("POST", `/api/sessions/${id}/end`);
check("end interview", r.status === 200 && ["evaluating", "evaluated"].includes(r.data.status));

r = await call("PUT", `/api/sessions/${id}/questions/2/answer`, { transcript: ANSWER });
check("can't answer after the end", r.status === 409);

console.log("… waiting for the AI evaluation (can take a minute or two)");
r = await call("GET", `/api/sessions/${id}/report`);
for (let i = 0; i < 90 && ["evaluating", "completed"].includes(r.data.status); i++) {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  r = await call("GET", `/api/sessions/${id}/report`);
}
const items = r.data.items || [];
check("report is ready", ["evaluated", "evaluation_failed"].includes(r.data.status), `status: ${r.data.status}`);
check("skipped questions are 'not evaluated', not zero", items[1]?.evaluation?.status === "not_evaluable");
check("the answered question has a result", Boolean(items[0]?.evaluation), items[0]?.evaluation?.status);

// 7. History
r = await call("GET", "/api/sessions");
check("history lists the interview", r.status === 200 && r.data.some((s) => s.id === id));

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
