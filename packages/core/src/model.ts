/**
 * Document model — the same three workstations as the web app: Write, Journal,
 * Novel. A mode is an override of layout and chrome, never a separate app;
 * Write and Novel share one buffer, Journal owns dated entries.
 */

export type WorkstationMode = "write" | "journal" | "novel";

export type DocumentType = "document" | "chapter";

export type WriterDocument = {
  id: string;
  title: string;
  projectId: string | null;
  docType: DocumentType;
  content: string;
  position: number;
  updatedAt: number;
};

export type Project = {
  id: string;
  title: string;
  createdAt: number;
};

export type JournalEntry = {
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  content: string;
  updatedAt: number;
};

export type ModeConfig = {
  letter: string;
  label: string;
  /** Content measure override; null passes through to the page setting. */
  maxWidth: number | null;
  /** Leading override; null passes through to the page setting. */
  lineHeight: number | null;
  /** Restrained signature color; null borrows the live theme accent. */
  defaultColor: string | null;
};

export const MODE_CONFIG: Record<WorkstationMode, ModeConfig> = {
  write: { letter: "W", label: "Write", maxWidth: null, lineHeight: null, defaultColor: null },
  journal: {
    letter: "J",
    label: "Journal",
    maxWidth: 640,
    lineHeight: 1.7,
    defaultColor: "#8A8175",
  },
  novel: {
    letter: "N",
    label: "Novel",
    maxWidth: 720,
    lineHeight: 1.8,
    defaultColor: "#5B6470",
  },
};

export const MODE_ORDER: WorkstationMode[] = ["write", "journal", "novel"];

export const SAMPLE_TEXT = `"It is the time you have wasted for your rose that makes your rose so important."

"People have forgotten this truth," the fox said. "But you must not forget it. You become responsible forever for what you have tamed. You are responsible for your rose."

"What is essential is invisible to the eye," the little prince repeated, so that he would be sure to remember. "It is the time you have wasted for your rose that makes your rose so important."

The little prince went away, to look again at the roses. "You are not at all like my rose," he said. "As yet you are nothing. No one has tamed you, and you have tamed no one. You are like my fox when I first knew him. He was only a fox like a hundred thousand other foxes. But I have made him my friend, and now he is unique in all the world."

— Antoine de Saint-Exupéry, The Little Prince`;

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Local day key, never UTC — a journal entry belongs to the writer's day. */
export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayKey(now: Date = new Date()): string {
  return dateKey(now);
}

export function shiftDateKey(key: string, days: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/** "Thursday · 13 November" — the journal masthead, in the app's own voice. */
export function formatJournalDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) return key;
  const date = new Date(year, month - 1, day);
  return `${DAY_NAMES[date.getDay()]} · ${day} ${MONTH_NAMES[date.getMonth()]}`;
}

export function formatShortDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) return key;
  return `${MONTH_NAMES[month - 1]?.slice(0, 3)} ${day}`;
}

export function relativeDayLabel(key: string, now: Date = new Date()): string {
  const today = todayKey(now);
  if (key === today) return "Today";
  if (key === shiftDateKey(today, -1)) return "Yesterday";
  if (key === shiftDateKey(today, 1)) return "Tomorrow";
  return formatJournalDate(key);
}

export function nextDocumentTitle(documents: readonly WriterDocument[]): string {
  const numbered = documents.filter((document) => /^Untitled \d+$/.test(document.title));
  return `Untitled ${numbered.length + 1}`;
}

export function nextChapterTitle(documents: readonly WriterDocument[], projectId: string): string {
  const chapters = documents.filter(
    (document) => document.projectId === projectId && document.docType === "chapter",
  );
  return `Chapter ${chapters.length + 1}`;
}

export function documentsInProject(
  documents: readonly WriterDocument[],
  projectId: string | null,
): WriterDocument[] {
  return documents
    .filter((document) => document.projectId === projectId && document.docType !== "chapter")
    .sort((a, b) => a.position - b.position);
}

export function chaptersInProject(
  documents: readonly WriterDocument[],
  projectId: string | null,
): WriterDocument[] {
  if (!projectId) return [];
  return documents
    .filter((document) => document.projectId === projectId && document.docType === "chapter")
    .sort((a, b) => a.position - b.position);
}

export function upsertJournalEntry(
  entries: readonly JournalEntry[],
  date: string,
  content: string,
  updatedAt: number,
): JournalEntry[] {
  const next = entries.filter((entry) => entry.date !== date);
  next.push({ date, content, updatedAt });
  return next.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function journalEntryFor(
  entries: readonly JournalEntry[],
  date: string,
): JournalEntry | undefined {
  return entries.find((entry) => entry.date === date);
}

/** 220 wpm, rounded up, min 1 — the receipt's "reading time". */
export function readingMinutes(words: number): number {
  if (words <= 0) return 0;
  return Math.max(1, Math.ceil(words / 220));
}
