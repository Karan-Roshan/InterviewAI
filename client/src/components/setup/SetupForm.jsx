// The setup form: role, resume, topics and format; starts a new interview.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { api } from "../../lib/api.js";
import { DEFAULT_QUESTIONS, MAX_SKILL_TOPICS, ROLE_PRESETS, standardTopicFor } from "../../lib/constants.js";
import { Card } from "../ui.jsx";
import { ResumeUpload } from "./ResumeUpload.jsx";
import { TopicPicker } from "./TopicPicker.jsx";
import { SkillTopicPicker } from "./SkillTopicPicker.jsx";
import { FormatPicker } from "./FormatPicker.jsx";
import { SetupSummary } from "./SetupSummary.jsx";

// The "New interview" form: role, resume, topics and format.
export function SetupForm() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [topics, setTopics] = useState(["react", "javascript"]); // standard topics, e.g. "react"
  const [skills, setSkills] = useState([]); // all skills found in the resume (or added by hand)
  const [skillTopics, setSkillTopics] = useState([]); // the skills chosen as interview topics
  const [difficulty, setDifficulty] = useState("easy");
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTIONS);
  const [resumeNote, setResumeNote] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Skills that are not one of the standard topics.
  const extraSkills = skills.filter((skill) => !standardTopicFor(skill));
  const allTopics = [...topics, ...skillTopics];

  // Turns a topic on or off.
  function toggleTopic(id) {
    if (topics.includes(id)) setTopics(topics.filter((t) => t !== id));
    else setTopics([id, ...topics]);
  }

  // Add or remove a resume skill as a topic (max 10; newest first).
  function toggleSkillTopic(skill) {
    if (skillTopics.includes(skill)) setSkillTopics(skillTopics.filter((s) => s !== skill));
    else if (skillTopics.length < MAX_SKILL_TOPICS) setSkillTopics([skill, ...skillTopics]);
  }

  // Adds a skill the user typed.
  function addSkill(skill) {
    const standard = standardTopicFor(skill);
    if (standard) {
      if (!topics.includes(standard)) setTopics([standard, ...topics]);
      return;
    }
    const existing = skills.find((s) => s.toLowerCase() === skill.toLowerCase());
    if (!existing) setSkills([skill, ...skills]);
    const name = existing || skill;
    if (!skillTopics.includes(name) && skillTopics.length < MAX_SKILL_TOPICS) setSkillTopics([name, ...skillTopics]);
  }

  // Fills the form using the resume results.
  function applyResume(result) {
    const applied = []; // for the note: what we changed

    setSkills(result.skills);

    const matchedTopics = [...new Set([...result.topics, ...result.skills.map(standardTopicFor).filter(Boolean)])];
    if (matchedTopics.length) {
      setTopics(matchedTopics);
      applied.push(`${matchedTopics.length} matching topic${matchedTopics.length === 1 ? "" : "s"}`);
    }

    const chosenSkills = result.skills.filter((s) => !standardTopicFor(s)).slice(0, MAX_SKILL_TOPICS);
    setSkillTopics(chosenSkills);
    if (chosenSkills.length)
      applied.push(`${chosenSkills.length} of your skill${chosenSkills.length === 1 ? "" : "s"} as topics`);

    if (!role.trim() && result.suggestedRole) {
      setRole(result.suggestedRole);
      applied.push(`the role "${result.suggestedRole}"`);
    }
    if (result.suggestedDifficulty) {
      setDifficulty(result.suggestedDifficulty);
      applied.push(`${result.suggestedDifficulty} difficulty`);
    }

    setResumeNote(applied.length ? `From your resume we selected ${applied.join(", ")}. Adjust anything below.` : null);
  }

  // Resume removed: forget its skills.
  function clearResume() {
    setSkills([]);
    setSkillTopics([]);
    setResumeNote(null);
  }

  // Create the interview on the server and open it.
  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setSubmitting(true);
    setError(null);
    try {
      const interview = await api.createSession({
        role: role.trim() || null,
        topics,
        difficulty,
        questionCount,
        skills,
        skillTopics,
      });
      navigate(`/interview/${interview.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]" noValidate>
      {/* Left column: the four setup steps */}
      <div className="min-w-0 space-y-6">
        {/* Step 1: target role */}
        <Card>
          <StepHeading number="1" title="Target role" hint="Optional — gives the evaluator context for your answers." />
          <RoleInput role={role} setRole={setRole} setTopics={setTopics} />
        </Card>

        {/* Step 2: resume upload */}
        <Card>
          <StepHeading
            number="2"
            title="Resume"
            hint="Optional — upload it and we'll pick out your skills and tailor the questions to them."
          />
          <ResumeUpload skills={skills} onAnalyzed={applyResume} onClear={clearResume} />
          {resumeNote && skills.length > 0 && (
            <p className="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700">{resumeNote}</p>
          )}
        </Card>

        {/* Step 3: topics and resume skills */}
        <Card>
          <fieldset className="min-w-0">
            <legend className="w-full">
              <StepHeading
                number="3"
                title="Topics"
                hint="Optional — pick topics and skills, or leave them all off for a mixed interview."
              />
            </legend>
            <TopicPicker topics={topics} onToggle={toggleTopic} />
            <SkillTopicPicker
              skills={extraSkills}
              selected={skillTopics}
              onToggle={toggleSkillTopic}
              onAdd={addSkill}
            />
          </fieldset>
        </Card>

        {/* Step 4: difficulty and number of questions */}
        <Card>
          <StepHeading number="4" title="Format" />
          <FormatPicker
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            questionCount={questionCount}
            setQuestionCount={setQuestionCount}
          />
        </Card>
      </div>

      {/* Right column: live summary and Start button */}
      <SetupSummary
        role={role}
        allTopics={allTopics}
        skills={skills}
        skillTopics={skillTopics}
        difficulty={difficulty}
        questionCount={questionCount}
        error={error}
        submitting={submitting}
      />
    </form>
  );
}

// The numbered heading at the top of each card.
function StepHeading({ number, title, hint }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-900 text-xs font-bold text-white">
        {number}
      </span>
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        {hint && <p className="mt-0.5 text-sm text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}

// Role text box plus preset buttons; a preset also picks matching topics.
function RoleInput({ role, setRole, setTopics }) {
  return (
    <>
      <label htmlFor="role" className="sr-only">
        Role
      </label>
      {/* Role text box */}
      <div className="relative mt-5">
        <Briefcase
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
        <input
          id="role"
          value={role}
          maxLength={80}
          onChange={(e) => setRole(e.target.value)}
          placeholder="e.g. Full Stack Developer Intern"
          className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 pl-11 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      {/* One-click role presets (also pick matching topics) */}
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Role presets">
        {ROLE_PRESETS.map((preset) => (
          <button
            key={preset.role}
            type="button"
            onClick={() => {
              setRole(preset.role);
              setTopics(preset.topics);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              role === preset.role
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-indigo-700 hover:ring-indigo-300"
            }`}
          >
            {preset.role}
          </button>
        ))}
      </div>
    </>
  );
}
