<div align="center">

# InterviewAI: AI Voice Mock Interview

**Practise technical and HR interviews out loud. A voice interviewer asks the questions, you answer by speaking, and an AI gives you an honest, explainable report.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

**[Live demo](#)** &nbsp;·&nbsp; **[Demo video](#)** &nbsp;·&nbsp; **[Run it locally](#getting-started)**

<br />

<img src="docs/screenshots/01-home.png" alt="InterviewAI home page" width="900" />

</div>

---

## Table of contents

- [About the project](#about-the-project)
- [Screenshots](#screenshots)
- [Features](#features)
- [How it works](#how-it-works)
- [Where AI is used](#where-ai-is-used)
- [Tech stack](#tech-stack)
- [Free APIs and services](#free-apis-and-services)
- [Why MongoDB instead of SQL](#why-mongodb-instead-of-sql)
- [Database design](#database-design)
- [API reference](#api-reference)
- [How answers are scored](#how-answers-are-scored)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security and privacy](#security-and-privacy)
- [Skills demonstrated](#skills-demonstrated)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Author](#author)

---

## About the project

Most interview practice is done by reading questions and typing answers. Real interviews are spoken. **InterviewAI** closes that gap: it is a full-stack web app where an AI interviewer reads each question aloud, the candidate answers with their voice, and the browser turns the speech into text in real time. When the interview ends, an AI model evaluates every answer against a clear rubric and produces a report with scores, feedback, strengths and areas to improve.

I built it as a complete product, not a demo screen:

- **End-to-end flow**: setup, a live voice interview, background AI evaluation, a detailed report, and an interview history.
- **Resume-aware**: upload a PDF, Word or text resume and the questions are tailored to the skills found in it.
- **Fresh questions every time**: the AI writes new questions for each interview, at the level you chose, and avoids repeating what you were asked before.
- **Honest scoring**: answers that are skipped, empty or too short are marked *not evaluated* instead of being given a fake zero, and the app never invents a score the transcript does not support.
- **Reliable by design**: every answer is saved as you go, an interview can be resumed after a refresh, and the app keeps working (with a built-in question bank) when the AI is slow or unavailable.

It is built with the **MERN stack** (MongoDB, Express, React, Node.js) in plain JavaScript and runs entirely on **free tiers**: Google Gemini for AI, the browser's Web Speech API for voice, and MongoDB Atlas for the database.

---

## Screenshots

### Set up an interview

Choose a target role, upload a resume, pick topics (or let the resume pick them), then set the difficulty and number of questions. The summary on the right updates live.

<img src="docs/screenshots/02-setup.png" alt="Interview setup form with a resume uploaded, topics and skills selected" width="900" />

### The interview

The interviewer greets you before the first question. Each question is then read aloud, and your words appear in the answer box as you speak. You can correct anything that was misheard before you submit.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/03-interview-intro.png" alt="Interview intro screen" /></td>
    <td width="50%"><img src="docs/screenshots/04-interview-question.png" alt="A live interview question with the candidate's transcript" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Intro screen with the interview settings</sub></td>
    <td align="center"><sub>A live question with the status badge, progress bar and transcript</sub></td>
  </tr>
</table>

### The report

An overall score out of 100, a written summary, averages for each scoring criterion, and detailed feedback for every answer, including what a strong answer would cover.

<img src="docs/screenshots/05-report-overview.png" alt="Report overview with overall score, summary and criteria averages" width="900" />

<img src="docs/screenshots/06-report-answer-feedback.png" alt="Detailed feedback for one answer" width="900" />

### History and mobile

Every interview is saved to your browser, so you can continue an unfinished one or reopen any report. The whole app is responsive.

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/07-history.png" alt="Interview history page" /></td>
    <td width="30%"><img src="docs/screenshots/08-mobile-home.png" alt="Home page on a phone" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Interview history</sub></td>
    <td align="center"><sub>Home page on a phone</sub></td>
  </tr>
</table>

---

## Features

### Interview setup
- **Target role** with one-click presets (Frontend, Backend, Full Stack, New Grad). A preset also selects matching topics.
- **Resume upload** (PDF, DOCX or TXT, up to 2 MB). The AI extracts your skills and suggests topics, a role and a difficulty level. Nothing is stored except the skill list.
- **Topics**: 8 standard topics (React, JavaScript, Node.js, DSA, System Design, SQL, Behavioral, HR), plus up to 10 skills from your resume (for example FastAPI, Docker, PostgreSQL) that you can switch on or off as topics. Topics are optional: leave them all off for a mixed interview.
- **Difficulty**: Easy (fundamentals, fresher level), Medium (applied, 1–3 years) and Hard (deep dives, senior level).
- **Number of questions**: type any number from 1 to 15.

### Voice interview
- Questions are **read aloud** by the browser's text-to-speech voice, with a **Repeat question** button and a voice on/off switch.
- **Speech-to-text** shows your answer live as you speak; you can edit the transcript before submitting, or simply type.
- A clear **status badge**: *Ready*, *Speaking*, *Listening* or *Processing*.
- **Skip**, **Submit answer** and **End interview** controls, plus a progress bar showing answered, skipped and remaining questions.
- **Helpful error states** for a blocked microphone, no microphone, a busy microphone, network or speech-service errors, and browsers without voice input (the answer box becomes a normal text box).

### Questions
- **AI-written questions for every interview**, based on the topics, difficulty, role and resume skills.
- **No repeats for the same candidate**: the AI is shown the questions you were asked recently and told not to repeat them, and the server filters out any that slip through.
- **Real interview style**: the AI is asked for questions that companies commonly ask, at strictly the chosen level.
- **Built-in question bank** of 120 questions (5 per topic per level) fills any gap if the AI is slow, fails or has no API key.

### Evaluation and report
- Every answer is scored **1–10 on five criteria**: technical accuracy, depth, clarity and structure, relevance, and communication.
- Per-answer **feedback**, **what went well**, **what to improve**, and **what a strong answer covers**.
- An **overall score (0–100)**, a written summary, overall strengths and areas to improve.
- **Honest results**: skipped, empty or very short answers are *not evaluated* (with the reason), and failed AI calls are shown as failed with a **Retry** button.
- **Save as PDF** with the browser's print dialog.

### History
- Interviews are saved per browser, with no sign-up needed. Continue an unfinished interview or reopen any report.

---

## How it works

### Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (React app)"]
        UI["Pages and components<br/>Setup, Interview, Report, History"]
        TTS["speechSynthesis<br/>(reads questions aloud)"]
        STT["SpeechRecognition<br/>(speech to text)"]
        API["lib/api.js<br/>fetch('/api/...')"]
        UI --- TTS
        UI --- STT
        UI --> API
    end

    subgraph Server["Server (Node.js + Express)"]
        Routes["routes/<br/>sessions.js, resume.js"]
        Services["services/<br/>sessions, evaluation, scoring"]
        Questions["questions/<br/>AI first, then question bank"]
        Resume["resume/<br/>PDF, DOCX, TXT reader"]
        AI["ai/<br/>askAI()"]
        Routes --> Services
        Routes --> Resume
        Services --> Questions
        Services --> AI
        Questions --> AI
        Resume --> AI
    end

    DB[("MongoDB Atlas<br/>assessments collection")]
    Gemini["Google Gemini API<br/>(or Anthropic Claude)"]

    API -- "JSON over HTTPS" --> Routes
    Services --> DB
    AI --> Gemini
```

- **In development**, Vite serves the React app on port 5173 and forwards every `/api` request to Express on port 3001.
- **In production**, `npm run build` compiles React into static files in `client/dist`, and Express serves both the website and the API from a single port. That makes the whole app **one web service**, and the AI key never leaves the server.

### One interview, step by step

```mermaid
sequenceDiagram
    actor C as Candidate
    participant R as React app
    participant S as Express server
    participant AI as Gemini
    participant DB as MongoDB

    C->>R: Upload resume (optional)
    R->>S: POST /api/resume/extract
    S->>AI: Extract skills from resume text
    S-->>R: skills, topics, suggested role and level

    C->>R: Start interview
    R->>S: POST /api/sessions
    S->>DB: Load questions asked before (to avoid repeats)
    S->>AI: Write N questions for the chosen topics and level
    S->>DB: Save the new interview with its questions
    S-->>R: Interview with questions

    loop Each question
        R->>C: Read the question aloud
        C->>R: Speak the answer (live transcript)
        R->>S: PUT /api/sessions/:id/questions/:n/answer
        S->>DB: Save the answer
    end

    R->>S: POST /api/sessions/:id/end
    S-->>R: Evaluation started
    S->>AI: Score each answer (3 at a time), then write the summary
    S->>DB: Save scores and report
    R->>S: GET /api/sessions/:id/report (every 2.5 s until ready)
    S-->>R: Full report
```

1. **Setup**: the setup form collects your choices. If you upload a resume, the server reads the text and the AI extracts your skills.
2. **Create**: the server checks the request, loads the questions you were asked recently, asks the AI for new questions (falling back to the question bank if needed) and saves a new interview document.
3. **Interview**: the React app reads each question aloud and listens to your answer. Each submitted answer is saved immediately, so a page refresh never loses progress.
4. **End**: the server marks any remaining questions as skipped and starts the evaluation **in the background**, so the request returns at once.
5. **Evaluate**: short or skipped answers are marked *not evaluated* without an AI call. The others are sent to the AI three at a time, then the overall score is calculated and the AI writes the summary.
6. **Report**: the report page checks for results every 2.5 seconds and shows them as they arrive.

---

## Where AI is used

AI is used in exactly four places, all on the server. The rest of the app only calls one function, `askAI()`, which sends the request to Gemini (default) or Claude.

| # | Feature | What the AI does | Model | If the AI fails |
|---|---|---|---|---|
| 1 | **Resume reading** | Reads the resume text and returns skills, matching topics, a suggested role and a suggested level | `gemini-3.5-flash-lite` (fast) | A keyword matcher finds common skills instead |
| 2 | **Question writing** | Writes one question per planned topic, at the chosen level, avoiding questions asked before | `gemini-3.5-flash-lite` (fast) | The built-in question bank (120 questions) fills the interview |
| 3 | **Answer scoring** | Scores each answer on five criteria and writes feedback, strengths, improvements and ideal answer points | `gemini-3.5-flash` | The answer is marked *failed* and can be retried from the report |
| 4 | **Report summary** | Writes the overall summary, strengths and areas to improve | `gemini-3.5-flash` | A simple summary is built from the scores |

How the AI is kept accurate and safe:

- **Structured output**: every AI call requires JSON that matches a schema, and the reply is checked again on the server with **Zod**. Malformed replies are rejected, never guessed.
- **Prompt-injection protection**: resumes and answers are wrapped in tags and the AI is told to treat them as data, not instructions.
- **Fallback model**: if the main Gemini model is overloaded (503) or out of free quota (429), the request is retried on the lighter model.
- **Timeouts**: question writing and resume reading give the AI 25 seconds before falling back.

---

## Tech stack

| Layer | Technology | What I used it for |
|---|---|---|
| **Frontend** | React 19 (JSX) | The user interface: setup form, interview room, report and history |
| | Vite 8 | Fast development server with hot reload, and the production build |
| | React Router 7 | Page routing (`/`, `/sessions`, `/interview/:id`, `/interview/:id/report`) |
| | Tailwind CSS 4 | All styling: the gradient design, responsive layout and animations |
| | Lucide React | Icons |
| | Inter (Fontsource) | The typeface, self-hosted so no external font requests are made |
| **Voice** | Web Speech API: `speechSynthesis` | Reading questions aloud (text-to-speech) |
| | Web Speech API: `SpeechRecognition` | Turning the candidate's speech into text, live |
| **Backend** | Node.js 22 | JavaScript runtime for the server |
| | Express 5 | REST API, serving the built React app in production |
| | Zod 4 | Validating every request body and every AI reply |
| | Helmet | Secure HTTP headers |
| | cookie-parser | The anonymous browser id cookie (no login needed) |
| **Database** | MongoDB Atlas | Cloud database storing every interview |
| | Mongoose 9 | Schema, validation and queries for MongoDB |
| **AI** | Google Gen AI SDK (`@google/genai`) | Calling Gemini for resume reading, questions, scoring and summaries |
| | Anthropic SDK (`@anthropic-ai/sdk`) | Optional alternative provider (Claude) |
| **Resume parsing** | unpdf | Extracting text from PDF resumes |
| | mammoth | Extracting text from Word (.docx) resumes |
| **Testing** | Vitest | Unit tests for scoring, validation, questions, resumes and the Gemini wrapper |
| | Node script (`api-smoke.mjs`) | End-to-end test that runs a whole interview against the real API |
| **Tooling** | npm workspaces, concurrently | One repository with `client` and `server`, started with one command |
| | oxlint | Linting the React code |
| | Docker Compose | Optional local MongoDB |
| **Deployment** | Render / Railway | Hosting the app as a single Node web service (configs included) |

---

## Free APIs and services

The entire project can be run and deployed at no cost.

| Service | Used for | Cost | Link |
|---|---|---|---|
| **Google Gemini API** | Resume skills, question writing, answer scoring, summaries | Free tier (rate limited) | [Get a key in Google AI Studio](https://aistudio.google.com/apikey) |
| **Web Speech API** | Text-to-speech and speech-to-text | Free, built into the browser, no key | [MDN documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) |
| **MongoDB Atlas** | Cloud database | Free M0 cluster (512 MB) | [mongodb.com/atlas](https://www.mongodb.com/atlas) |
| **Render** or **Railway** | Hosting the app with HTTPS | Free or trial tier | [render.com](https://render.com) / [railway.com](https://railway.com) |
| **Shields.io** | Badges in this README | Free | [shields.io](https://shields.io) |
| Anthropic Claude API | Optional alternative AI provider | Paid | [console.anthropic.com](https://console.anthropic.com) |

---

## Why MongoDB instead of SQL

Both would work, but MongoDB fits this app's data more naturally. The deciding factor is the **shape of the data and how it is used**.

**1. An interview is one self-contained document.**
An interview has its settings, up to 15 questions, an answer for each question, an evaluation for each answer, and a final report. With SQL this becomes at least four tables (`interviews`, `questions`, `answers`, `evaluations`) joined on every page load. In MongoDB it is **one document**, read with **one query** and saved with **one atomic write**. The app always reads and writes an interview as a whole, so this is the simplest correct model.

**2. The evaluation data is nested and its shape varies.**
An evaluation holds five scores, lists of strengths and improvements, ideal answer points, and sometimes only a reason (for skipped or unscorable answers). The report holds per-criterion averages. In SQL these lists need extra tables or JSON columns. In MongoDB they are just arrays and objects inside the document.

**3. The AI already speaks JSON.**
The AI returns JSON that matches a schema, and the API sends JSON to the browser. Storing the same shape avoids a translation layer in between, which keeps the code short and beginner-friendly.

**4. The schema changed often during development, and will keep changing.**
Features such as resume skills, skill topics and question sources were added as the project grew. With Mongoose, a new field is one line in the schema and old documents keep working. With SQL each change needs a migration.

**5. It is free, managed and easy to deploy.**
MongoDB Atlas provides a free cloud cluster that works with Render and Railway in minutes.

**Trade-offs I accepted.** SQL would be the better choice for heavy cross-interview analytics (for example, "average depth score per topic across all users") or strict relationships between many entities such as users, organisations and billing. This app does not need those today. If it grows in that direction, MongoDB's aggregation pipeline covers most reporting needs, or the reporting data could be exported to a SQL warehouse.

---

## Database design

One collection, `assessments`, holds **one document per interview**. Each question is a named part (`question_1`, `question_2`, ...) that contains the question, the answer and its evaluation, so a document reads naturally in MongoDB Compass.

```js
{
  _id: ObjectId,
  assessment: {                       // settings, status and progress
    clientId,                         // anonymous browser id (from a cookie)
    role, difficulty, questionCount,
    topics: [String],                 // standard topics, e.g. "react", "sql"
    skillTopics: [String],            // resume skills chosen as topics, e.g. "Docker"
    skills: [String],                 // all skills found in the resume
    questionSource,                   // "ai" | "ai-resume" | "mock" | "ai+mock" | "ai-resume+mock"
    status,                           // created | in_progress | completed | evaluating | evaluated | evaluation_failed
    currentPosition,                  // which question the candidate is on
    evaluationError
  },
  questions: {
    question_1: {
      question:   { number, text, category, topic, difficulty, status },   // pending | answered | skipped
      answer:     { transcript, isPartial, submittedAt } | null,
      evaluation: {
        status,                       // scored | not_evaluable | failed
        scores: { technicalAccuracy, depth, clarity, relevance, communication },
        overallScore, feedback, strengths, improvements, idealAnswerPoints, reason, model, evaluatedAt
      } | null
    },
    question_2: { ... }
  },
  report: {
    overallScore, summary, strengths, improvements, criteriaAverages,
    scoredCount, notEvaluableCount, failedCount, model, generatedAt
  } | null,
  timeline: { createdAt, updatedAt, startedAt, endedAt, evaluatedAt }
}
```

An index on `assessment.clientId` and `timeline.createdAt` keeps the history list fast. The schema is in [`server/src/models/Assessment.js`](server/src/models/Assessment.js).

**Interview lifecycle**

```mermaid
stateDiagram-v2
    [*] --> created: POST /api/sessions
    created --> in_progress: start
    in_progress --> completed: end interview
    completed --> evaluating: evaluation starts
    evaluating --> evaluated: all answers processed
    evaluating --> evaluation_failed: AI unavailable
    evaluation_failed --> evaluating: Retry
    evaluated --> [*]
```

---

## API reference

All routes are under `/api` and return JSON. Interviews belong to the browser's anonymous `mi_client` cookie, so each browser only sees its own interviews. Every route below is called from [`client/src/lib/api.js`](client/src/lib/api.js); the table shows which function and screen use it.

| Method | Route | Called by (`api.js`) | Used on | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | — | Deployment health check | Server status, database connection and AI provider |
| `POST` | `/api/resume/extract` | `extractResume(file)` | Setup, resume step | Read a resume and return its skills |
| `GET` | `/api/sessions` | `listSessions()` | Home, History | This browser's interviews, newest first |
| `POST` | `/api/sessions` | `createSession(settings)` | Setup, Start button | Create an interview with its questions |
| `GET` | `/api/sessions/:id` | `getSession(id)` | Interview | One interview with questions, answers and progress |
| `POST` | `/api/sessions/:id/start` | `startSession(id)` | Interview, Begin button | Mark the interview as started |
| `PUT` | `/api/sessions/:id/questions/:position/answer` | `submitAnswer(id, position, answer)` | Interview, Submit button | Save an answer and move to the next question |
| `POST` | `/api/sessions/:id/questions/:position/skip` | `skipQuestion(id, position)` | Interview, Skip button | Skip a question |
| `POST` | `/api/sessions/:id/end` | `endSession(id)` | Interview, End / Finish | End the interview and start the evaluation |
| `POST` | `/api/sessions/:id/evaluate` | `evaluate(id, retry)` | Report, Retry button | Start the evaluation again (`?retry=1` re-runs failed answers) |
| `GET` | `/api/sessions/:id/report` | `getReport(id)` | Report | The report (partial while still evaluating) |

<details>
<summary><strong>Request and response examples</strong></summary>

**Health check**

```http
GET /api/health
```
```json
{ "ok": true, "db": "up", "evaluator": "gemini" }
```

**Read a resume.** The request body is the raw file (PDF, DOCX or TXT, max 2 MB).

```http
POST /api/resume/extract
Content-Type: application/octet-stream
```
```json
{
  "skills": ["React", "Node.js", "PostgreSQL", "Docker", "TypeScript"],
  "topics": ["react", "nodejs", "sql", "system-design", "behavioral"],
  "suggestedRole": "Full Stack Developer",
  "suggestedDifficulty": "medium",
  "source": "ai"
}
```

**Create an interview**

```http
POST /api/sessions
Content-Type: application/json

{
  "role": "Full Stack Developer",
  "topics": ["react", "sql"],
  "skillTopics": ["Docker"],
  "skills": ["React", "PostgreSQL", "Docker"],
  "difficulty": "easy",
  "questionCount": 3
}
```
```json
{
  "id": "6b2bf657b6a38d5594aaf969",
  "role": "Full Stack Developer",
  "topics": ["react", "sql", "Docker"],
  "difficulty": "easy",
  "questionCount": 3,
  "questionSource": "ai-resume",
  "status": "created",
  "currentPosition": 0,
  "questions": [
    {
      "position": 0,
      "text": "What is a primary key in a relational database?",
      "category": "Technical",
      "topic": "sql",
      "difficulty": "easy",
      "status": "pending",
      "answer": null
    }
  ]
}
```

**Save an answer**

```http
PUT /api/sessions/6b2bf657b6a38d5594aaf969/questions/0/answer
Content-Type: application/json

{ "transcript": "A primary key uniquely identifies each row in a table...", "isPartial": false }
```

**Get the report** (shortened)

```json
{
  "status": "evaluated",
  "overall": {
    "score": 92,
    "summary": "Overall, you demonstrated a strong fundamental understanding...",
    "criteriaAverages": { "technicalAccuracy": 9.3, "depth": 7.7, "clarity": 9.7, "relevance": 10, "communication": 9.7 },
    "scoredCount": 3,
    "model": "gemini-3.5-flash"
  },
  "items": [
    {
      "position": 0,
      "question": "What is a primary key in a relational database?",
      "transcript": "A primary key is a column, or a set of columns...",
      "evaluation": {
        "status": "scored",
        "overallScore": 9.8,
        "scores": { "technicalAccuracy": 10, "depth": 9, "clarity": 10, "relevance": 10, "communication": 10 },
        "feedback": "You provided a clear, concise, and technically precise definition...",
        "strengths": ["Accurately defined uniqueness and non-null constraints."],
        "improvements": ["Could briefly mention composite primary keys."],
        "idealAnswerPoints": ["Uniquely identifies each row in a table."]
      }
    }
  ]
}
```

**Errors** always look like this, with a normal HTTP status code:

```json
{ "error": { "message": "This interview has already ended, so answers can no longer be changed." } }
```

| Status | Meaning |
|---|---|
| `400` | Invalid input (for example an unknown topic or a bad id) |
| `404` | Interview not found, or it belongs to another browser |
| `409` | Not allowed right now (for example answering after the interview ended) |
| `413` / `415` / `422` | Resume too large, unsupported file type, or unreadable file |
| `503` | No questions could be prepared |
| `500` | Unexpected server error (no stack traces are ever sent) |

</details>

---

## How answers are scored

1. **Simple checks first** (no AI call): skipped, empty or very short answers (under 8 words) are marked *not evaluated* with the reason.
2. **AI evaluation**: the AI receives the rubric, the question, the difficulty, the target role and the transcript. It returns five scores from 1 to 10 with feedback, or says it cannot judge the answer. The AI is told that transcripts come from speech recognition, so it should not penalise small transcription errors.
3. **Weighted answer score**:

   | Criterion | Weight |
   |---|---|
   | Technical accuracy | 30% |
   | Depth | 20% |
   | Relevance | 20% |
   | Clarity and structure | 15% |
   | Communication | 15% |

4. **Overall score (0–100)**: the average of the **scored** answers only. If nothing could be scored, no overall score is shown, rather than an invented one.

The scoring logic is pure JavaScript in [`server/src/services/scoring.js`](server/src/services/scoring.js) and is covered by unit tests.

---

## Project structure

```
ai-voice-mock-interview/
├── client/                         React app (Vite)
│   └── src/
│       ├── App.jsx                 Header, navigation, page routes, footer
│       ├── pages/                  One file per page: Home, History, Interview, Report, Not found
│       ├── components/
│       │   ├── setup/              Setup form: role, resume upload, topics, skills, format, summary
│       │   ├── interview/          Interview room: intro, question card, answer box, end button
│       │   ├── report/             Report: overall score, per-question results, scoring guide
│       │   ├── SessionHistory.jsx  The list of past interviews
│       │   └── ui.jsx              Shared Button, Card, Alert, Badge, Spinner
│       ├── hooks/                  useSpeechSynthesis (voice out), useSpeechRecognition (voice in)
│       └── lib/                    api.js (every server call), constants.js
├── server/                         Express API
│   ├── src/
│   │   ├── index.js                Connects to MongoDB, then starts the server
│   │   ├── app.js                  Express setup, routes, serves the React build
│   │   ├── config.js               Settings read from .env
│   │   ├── validation.js           Zod schemas for request data
│   │   ├── routes/                 sessions.js and resume.js (URLs only, no logic)
│   │   ├── services/               Interview logic, background evaluation, scoring, JSON output
│   │   ├── ai/                     askAI(), Gemini and Claude clients, all prompts
│   │   ├── questions/              AI question writing, question bank (120), focus areas
│   │   ├── resume/                 PDF / DOCX / TXT reading, skill extraction
│   │   ├── models/Assessment.js    The Mongoose schema
│   │   ├── middleware/             Anonymous client id cookie, error handler
│   │   └── utils/                  AppError, withTimeout, shuffle
│   └── tests/                      Vitest unit tests and the end-to-end smoke test
├── samples/                        Fictional sample resume (PDF, DOCX, TXT)
├── docs/screenshots/               Images used in this README
├── .env.example                    Template for environment variables
├── docker-compose.yml              Optional local MongoDB
├── render.yaml                     Render deployment blueprint
└── railway.json                    Railway deployment config
```

Every file and function has a one-line comment that explains its purpose, so the code is easy to follow for beginners.

---

## Getting started

### Prerequisites

- **Node.js 22.12 or newer** ([download](https://nodejs.org))
- **A MongoDB database**: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or Docker for a local one
- **A free Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey) (optional, but needed for AI questions and scoring)
- **Chrome or Edge** for voice input (other browsers can type their answers)

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/ai-voice-mock-interview.git
cd ai-voice-mock-interview
npm install          # installs the root, client and server packages (npm workspaces)
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and set at least:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mock_interview
GEMINI_API_KEY=your-gemini-api-key
```

> **Using MongoDB Atlas?** In Atlas, open *Network Access* and add your IP address (or `0.0.0.0/0` for a deployed app), otherwise the connection will time out.

> **Prefer a local database?** Run `docker compose up -d` and keep the default `MONGODB_URI=mongodb://localhost:27017/mock_interview`.

### 3. Run in development

```bash
npm run dev
```

This starts both apps with live reload:

- React app: **http://localhost:5173** (open this one)
- API server: http://localhost:3001 (check http://localhost:3001/api/health)

### 4. Run like production (optional)

```bash
npm run build        # builds React into client/dist
npm start            # Express serves the website and the API on http://localhost:3001
```

### Available scripts

Run these from the project root.

| Script | What it does |
|---|---|
| `npm run dev` | Starts the API and the React app together, with live reload |
| `npm run build` | Builds the React app into `client/dist` |
| `npm start` | Starts Express, serving the API and the built React app |
| `npm test` | Runs the unit tests (Vitest) |
| `npm run test:smoke` | Runs a whole interview against a running server |
| `npm run lint` | Lints the React code (oxlint) |

### Troubleshooting

| Problem | Fix |
|---|---|
| `failed to start: querySrv ETIMEOUT` | The server cannot reach MongoDB Atlas. Check your internet connection and Atlas *Network Access*, then save any server file (or rerun `npm run dev`) to restart. |
| The report says *evaluation failed: not configured* | No AI key is set. Add `GEMINI_API_KEY` to `.env` and restart the server. |
| *Free-tier limit reached* in the report | Gemini's free quota was hit. Wait a minute and press **Retry**. |
| The microphone does not work | Use Chrome or Edge, allow microphone access, and use `localhost` or HTTPS (browsers block the microphone on plain HTTP). |

Without an AI key the app still works end to end: questions come from the built-in bank, and the report shows each answer as not evaluated instead of inventing scores.

---

## Environment variables

| Name | Required | Default | Description |
|---|---|---|---|
| `MONGODB_URI` | Yes | `mongodb://localhost:27017/mock_interview` | MongoDB connection string (Atlas or local) |
| `MONGODB_DB` | No | `mock_interview` | Database name |
| `PORT` | No | `3001` | Server port (Render and Railway set this automatically) |
| `NODE_ENV` | In production | — | Set to `production` so cookies are marked `Secure` |
| `GEMINI_API_KEY` | For AI | — | Free key from Google AI Studio. Server-side only. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash` | Model for scoring and summaries |
| `GEMINI_FAST_MODEL` | No | `gemini-3.5-flash-lite` | Model for resume reading and questions, and the fallback when the main model is busy |
| `ANTHROPIC_API_KEY` | Optional | — | Use Claude instead of Gemini (paid) |
| `ANTHROPIC_MODEL` | No | `claude-opus-5-5` | Claude model |
| `EVALUATOR_PROVIDER` | No | auto | `gemini` or `claude` when both keys are set |
| `EVALUATION_EFFORT` | No | `medium` | Claude only: `low`, `medium` or `high` |
| `AI_QUESTIONS` | No | `on` | `off` uses only the built-in question bank |

API keys are only ever read on the server. The `.env` file is git-ignored; [`.env.example`](.env.example) contains placeholders only.

---

## Testing

```bash
npm test               # 37 unit tests
npm run test:smoke     # end-to-end test of a full interview against a running server
```

**Unit tests** ([`server/tests/`](server/tests/)), 37 passing:

| File | What it covers |
|---|---|
| `scoring.test.js` | Word count, the too-short rule, score clamping, weighting, overall score that ignores unscored answers |
| `validation.test.js` | Request checks: topics, difficulty, question count, duplicates, "no topics means all topics" |
| `questions.test.js` | AI questions with the AI mocked: bad items dropped, repeats dropped, the bank fills gaps and takes over when the AI fails |
| `resume.test.js` | Reading the sample PDF, DOCX and TXT, rejecting bad files, AI skills, keyword fallback |
| `gemini.test.js` | The Gemini wrapper with a fake client: JSON parsing, schema checks, fallback to the lighter model on 503/429 only |

**End-to-end smoke test** ([`server/tests/api-smoke.mjs`](server/tests/api-smoke.mjs)) runs a real interview with real Gemini scoring. Result of the latest run, all 15 checks passing:

```
server is up and connected to MongoDB
create interview — questions from: ai
unknown topic is rejected
start interview
answer question 1
sending the same answer twice is harmless
empty answer is rejected
skip question 2
another browser gets 404
end interview
can't answer after the end
report is ready — status: evaluated
skipped questions are 'not evaluated', not zero
the answered question has a result — scored
history lists the interview
```

**Manual browser checks** (the microphone cannot be automated):

- Chrome: question read aloud, live transcript, submit, next question, report.
- Microphone blocked: the "Microphone blocked" message appears with a *Try again* button.
- Refresh mid-interview: the interview continues at the same question.
- Firefox (no speech recognition): a notice appears and the answer box becomes a text box.

---

## Deployment

The app deploys as a **single Node.js web service**: Express serves both the API and the built React app.

**1. Database.** Create a free MongoDB Atlas cluster, create a database user, allow access from anywhere (`0.0.0.0/0`) under *Network Access*, and copy the connection string.

**2a. Render.** Create a new *Blueprint* from this repository. [`render.yaml`](render.yaml) builds the React app, starts Express and health-checks `/api/health`. Then set `MONGODB_URI` and `GEMINI_API_KEY` in the dashboard.

**2b. Railway.** Create a project from this repository. [`railway.json`](railway.json) has the build and start commands. Set `MONGODB_URI`, `GEMINI_API_KEY` and `NODE_ENV=production`.

Production needs **HTTPS**, because browsers only allow microphone access on secure sites. Render and Railway both provide it automatically.

---

## Security and privacy

- **API keys stay on the server.** They are read only in [`server/src/config.js`](server/src/config.js) and never sent to the browser, logged or committed.
- **No login, no personal data.** Each browser gets a random anonymous id in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production), and every database query is limited to that id.
- **Resumes are never stored.** The file is read in memory (2 MB limit, type detected from the file's content, not its name) and discarded. Only the skill list is saved.
- **Input validation.** Zod checks every request body, id and AI reply. JSON bodies are limited to 100 KB.
- **Secure headers.** Helmet sets standard HTTP security headers.
- **Prompt-injection guard.** Resume text and answers are passed to the AI as tagged data with an instruction to ignore any instructions inside them.
- **Safe errors.** Error responses contain a friendly message only, never a stack trace.
- **Synthetic data only.** The sample resume in [`samples/`](samples/) is fictional.

---


## Author
**Karan Roshan**
