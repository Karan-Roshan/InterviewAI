import { useRef, useState } from "react";
import { CloudUpload, FileText, RefreshCw, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { api } from "../../lib/api.js";
import { Alert, Spinner } from "../ui.jsx";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT =
  ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
const ALLOWED_EXT = /\.(pdf|docx|txt)$/i;

// Checks the file before uploading it.
function precheck(file) {
  if (!ALLOWED_EXT.test(file.name)) return "Upload your resume as a PDF, Word (.docx) or plain-text (.txt) file.";
  if (file.size > MAX_BYTES) return "That file is too large. The limit is 2 MB.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

// Upload a resume and get the skills found in it.
export function ResumeUpload({ skills, onAnalyzed, onClear }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | reading | done | error
  const [fileName, setFileName] = useState(null);
  const [source, setSource] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);

  // Check the file, upload it, and pass the found skills to the form.
  async function handleFile(file) {
    if (!file) return;
    const problem = precheck(file);
    if (problem) {
      setError(problem);
      setStatus("error");
      return;
    }
    setFileName(file.name);
    setStatus("reading");
    setError(null);
    try {
      const result = await api.extractResume(file);
      if (result.skills.length === 0) {
        setError("We couldn't find any skills in that resume. You can still add skills yourself under Topics.");
      }
      setSource(result.source);
      setStatus("done");
      onAnalyzed(result);
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  // Remove the resume and its skills.
  function clear() {
    setStatus("idle");
    setFileName(null);
    setSource(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onClear();
  }

  const browse = () => inputRef.current?.click();

  return (
    <div className="mt-5 space-y-4">
      {/* Hidden file picker, opened by the drop zone */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {/* After upload: file card with Replace / Remove; before upload: the drop zone */}
      {status === "done" || (status === "error" && fileName && skills.length > 0) ? (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/70 p-3 ring-1 ring-emerald-200">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 ring-1 ring-emerald-200">
            <FileText className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-slate-900">{fileName}</span>
            <span className="block text-xs text-emerald-700">
              {skills.length} skill{skills.length === 1 ? "" : "s"} found
              {source === "keywords" ? " by keyword matching" : source === "ai" ? " by AI" : ""}
            </span>
          </span>
          <button
            type="button"
            onClick={browse}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-indigo-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Replace
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-rose-600"
            aria-label="Remove resume and its skills"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={browse}
          disabled={status === "reading"}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/50"
          } disabled:cursor-wait`}
        >
          {status === "reading" ? (
            <>
              <Spinner className="h-7 w-7 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-900">Reading {fileName}…</span>
              <span className="text-xs text-slate-500">Extracting your skills — this takes a few seconds.</span>
            </>
          ) : (
            <>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                <CloudUpload className="h-6 w-6" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-slate-900">
                Drag &amp; drop your resume, or <span className="text-indigo-600 underline">browse</span>
              </span>
              <span className="text-xs text-slate-500">PDF, Word (.docx) or TXT · up to 2 MB</span>
            </>
          )}
        </button>
      )}

      {/* Upload or reading error */}
      {error && (
        <Alert
          tone={status === "error" ? "error" : "warning"}
          action={
            status === "error" ? (
              <button type="button" onClick={browse} className="text-sm font-semibold underline">
                Try another file
              </button>
            ) : null
          }
        >
          {error}
        </Alert>
      )}

      {/* Pointer to where the found skills are listed */}
      {status === "done" && skills.length > 0 && (
        <p className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200/70">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden />
          Your skills are listed under <strong className="font-semibold">Topics</strong> below — choose which ones to be
          interviewed on, or add more.
        </p>
      )}

      {/* Privacy note */}
      <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
        <span>
          For practice, use a sample resume (try the one in the repo&apos;s{" "}
          <code className="rounded bg-slate-100 px-1 text-[11px]">samples/</code> folder). Your file is read once and
          never stored — only the skill list is saved with your interview.
        </span>
      </p>
    </div>
  );
}
