import { AppError } from "../utils/errors.js";

// Turns an uploaded resume file (PDF, Word .docx or .txt) into plain text.

export const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_TEXT_LENGTH = 20_000; // the start of a resume is enough to find the skills

// Finds the file type from its first bytes: "pdf", "docx", "txt" or null.
export function detectType(buffer) {
  if (buffer.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return "docx";

  // Plain text: no zero bytes, and it reads as valid UTF-8.
  const start = buffer.subarray(0, 4096);
  if (start.includes(0)) return null;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(start.subarray(0, start.length - 4)); // last char may be cut off
    return "txt";
  } catch {
    return null;
  }
}

// Gets the text out of the file.
export async function extractResumeText(buffer) {
  if (!buffer || buffer.length === 0) throw new AppError(422, "We couldn't read that file. The file is empty.");

  const type = detectType(buffer);
  if (!type) throw new AppError(415, "Upload your resume as a PDF, Word (.docx) or plain-text (.txt) file.");

  let text;
  try {
    if (type === "pdf") {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      text = (await extractText(pdf, { mergePages: true })).text;
    } else if (type === "docx") {
      const mammoth = (await import("mammoth")).default;
      text = (await mammoth.extractRawText({ buffer })).value;
    } else {
      text = buffer.toString("utf8");
    }
  } catch (err) {
    console.warn(`[resume] could not read the ${type} file:`, err.message);
    const hint = type === "docx" ? "Make sure it is a .docx file (not .doc)." : "The file may be damaged or password-protected.";
    throw new AppError(422, `We couldn't read that file. ${hint}`);
  }

  // Tidy up the spacing.
  text = (text || "").replace(/\u0000/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 30) {
    throw new AppError(
      422,
      "We couldn't read that file. It has almost no selectable text — if it is a scanned image, export it as a text-based PDF.",
    );
  }
  return { type, text: text.slice(0, MAX_TEXT_LENGTH) };
}
