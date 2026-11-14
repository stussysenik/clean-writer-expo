import {
  DEFAULT_FONT_ID,
  DEFAULT_HIGHLIGHT_CONFIG,
  DEFAULT_THEME_ID,
  type FocusMode,
  type FontId,
  type HighlightConfig,
  type JournalEntry,
  type Project,
  type RisoTheme,
  SAMPLE_TEXT,
  type WorkstationMode,
  type WriterDocument,
  chaptersInProject,
  getTheme,
  journalEntryFor,
  nextChapterTitle,
  nextDocumentTitle,
  shiftDateKey,
  todayKey,
  upsertJournalEntry,
} from "@clean-writer/core";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { readCache, writeCache } from "../lib/storage";

export type Settings = {
  themeId: string;
  fontId: FontId;
  fontSizeOffset: number;
  lineHeight: number;
  letterSpacing: number;
  highlight: HighlightConfig;
  solo: keyof HighlightConfig | null;
  plain: boolean;
  focusMode: FocusMode;
  typewriter: boolean;
};

export type WriterCache = {
  version: 1;
  mode: WorkstationMode;
  content: string;
  /** The Write/Novel buffer, stashed while Journal is open. */
  writeBuffer: string;
  scratch: string;
  documents: WriterDocument[];
  projects: Project[];
  activeDocumentId: string | null;
  activeProjectId: string | null;
  journal: JournalEntry[];
  activeJournalDate: string;
  settings: Settings;
};

const DEFAULT_SETTINGS: Settings = {
  themeId: DEFAULT_THEME_ID,
  fontId: DEFAULT_FONT_ID,
  fontSizeOffset: 0,
  lineHeight: 1.6,
  letterSpacing: 0,
  highlight: DEFAULT_HIGHLIGHT_CONFIG,
  solo: null,
  plain: false,
  focusMode: "none",
  typewriter: true,
};

function initialCache(): WriterCache {
  return {
    version: 1,
    mode: "write",
    content: SAMPLE_TEXT,
    writeBuffer: SAMPLE_TEXT,
    scratch: SAMPLE_TEXT,
    documents: [],
    projects: [],
    activeDocumentId: null,
    activeProjectId: null,
    journal: [],
    activeJournalDate: todayKey(),
    settings: DEFAULT_SETTINGS,
  };
}

/**
 * Merge a stored cache over the defaults. Anything malformed is dropped rather
 * than trusted — a corrupt draft must never keep the app from opening.
 */
function hydrate(stored: WriterCache | null): WriterCache {
  if (!stored || stored.version !== 1) return initialCache();

  const base = initialCache();
  const settings = { ...base.settings, ...(stored.settings ?? {}) };

  return {
    ...base,
    ...stored,
    version: 1,
    content: typeof stored.content === "string" ? stored.content : base.content,
    writeBuffer: typeof stored.writeBuffer === "string" ? stored.writeBuffer : base.writeBuffer,
    scratch: typeof stored.scratch === "string" ? stored.scratch : base.scratch,
    documents: Array.isArray(stored.documents) ? stored.documents : [],
    projects: Array.isArray(stored.projects) ? stored.projects : [],
    journal: Array.isArray(stored.journal) ? stored.journal : [],
    activeJournalDate:
      typeof stored.activeJournalDate === "string" ? stored.activeJournalDate : todayKey(),
    settings: {
      ...settings,
      highlight: { ...DEFAULT_HIGHLIGHT_CONFIG, ...(settings.highlight ?? {}) },
      fontSizeOffset: Number.isFinite(settings.fontSizeOffset) ? settings.fontSizeOffset : 0,
      lineHeight: Number.isFinite(settings.lineHeight) ? settings.lineHeight : 1.6,
      letterSpacing: Number.isFinite(settings.letterSpacing) ? settings.letterSpacing : 0,
    },
  };
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

type WriterContextValue = {
  hydrated: boolean;
  state: WriterCache;
  theme: RisoTheme;
  mode: WorkstationMode;
  settings: Settings;
  content: string;
  activeDocument: WriterDocument | null;
  activeProject: Project | null;
  chapters: WriterDocument[];
  journalEntry: JournalEntry | null;
  setContent: (text: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  selectMode: (mode: WorkstationMode) => void;
  openDocument: (id: string) => void;
  createDocument: (projectId?: string) => void;
  deleteDocument: (id: string) => void;
  startNovel: () => void;
  addChapter: (projectId: string) => void;
  openJournal: (date: string) => void;
  shiftJournal: (days: number) => void;
  toggleHighlight: (key: keyof HighlightConfig) => void;
  setSolo: (key: keyof HighlightConfig | null) => void;
  cycleFocusMode: () => void;
  togglePlain: () => void;
  loadSample: () => void;
  clearPage: () => void;
  resetHighlights: () => void;
};

const WriterContext = createContext<WriterContextValue | null>(null);

const FOCUS_ORDER: FocusMode[] = ["none", "word", "sentence", "paragraph"];

export function WriterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WriterCache>(initialCache);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    readCache<WriterCache>().then((stored) => {
      if (cancelled) return;
      setState(hydrate(stored));
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced persistence: content is saved with the rest of the cache, so a
  // swipe away from the app never loses more than the debounce window.
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      writeCache(state);
    }, 400);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, hydrated]);

  // Flush the debounce when the writer leaves the app, so backgrounding is
  // a save point rather than a place where the last sentence goes missing.
  useEffect(() => {
    if (!hydrated) return;
    const subscription = AppState.addEventListener("change", (status) => {
      if (status !== "active") writeCache(state);
    });
    return () => subscription.remove();
  }, [state, hydrated]);

  const setContent = useCallback((text: string) => {
    setState((previous) => {
      const next: WriterCache = { ...previous, content: text };
      const now = Date.now();

      if (previous.mode === "journal") {
        next.journal = upsertJournalEntry(previous.journal, previous.activeJournalDate, text, now);
      } else if (previous.activeDocumentId) {
        next.documents = previous.documents.map((document) =>
          document.id === previous.activeDocumentId
            ? { ...document, content: text, updatedAt: now }
            : document,
        );
        next.writeBuffer = text;
      } else {
        next.scratch = text;
        next.writeBuffer = text;
      }

      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((previous) => ({
      ...previous,
      settings: { ...previous.settings, ...patch },
    }));
  }, []);

  const selectMode = useCallback((mode: WorkstationMode) => {
    setState((previous) => {
      if (previous.mode === mode) return previous;

      if (mode === "journal") {
        const date = previous.activeJournalDate || todayKey();
        const entry = journalEntryFor(previous.journal, date);
        return {
          ...previous,
          mode,
          writeBuffer: previous.content,
          activeJournalDate: date,
          content: entry?.content ?? "",
          journal: entry
            ? previous.journal
            : upsertJournalEntry(previous.journal, date, "", Date.now()),
        };
      }

      if (previous.mode === "journal") {
        return { ...previous, mode, content: previous.writeBuffer };
      }

      return { ...previous, mode };
    });
  }, []);

  const openDocument = useCallback((id: string) => {
    setState((previous) => {
      const document = previous.documents.find((candidate) => candidate.id === id);
      if (!document) return previous;
      if (previous.mode !== "journal" && previous.activeDocumentId === id) return previous;

      return {
        ...previous,
        mode: document.projectId ? "novel" : "write",
        activeDocumentId: document.id,
        activeProjectId: document.projectId,
        content: document.content,
        writeBuffer: document.content,
      };
    });
  }, []);

  const createDocument = useCallback((projectId?: string) => {
    setState((previous) => {
      const now = Date.now();
      const sameProject = previous.documents.filter(
        (document) => document.projectId === (projectId ?? null),
      );
      const document: WriterDocument = {
        id: makeId("doc"),
        title: projectId
          ? nextChapterTitle(previous.documents, projectId)
          : nextDocumentTitle(previous.documents),
        projectId: projectId ?? null,
        docType: projectId ? "chapter" : "document",
        content: "",
        position: sameProject.length + 1,
        updatedAt: now,
      };

      return {
        ...previous,
        mode: projectId ? "novel" : "write",
        documents: [...previous.documents, document],
        activeDocumentId: document.id,
        activeProjectId: projectId ?? null,
        content: "",
        writeBuffer: "",
      };
    });
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setState((previous) => {
      const remaining = previous.documents.filter((document) => document.id !== id);

      if (previous.activeDocumentId !== id) {
        return { ...previous, documents: remaining };
      }

      const fallback = remaining.slice().sort((a, b) => a.position - b.position)[0] ?? null;

      return {
        ...previous,
        documents: remaining,
        activeDocumentId: fallback?.id ?? null,
        activeProjectId: fallback?.projectId ?? null,
        mode: fallback?.projectId ? "novel" : "write",
        content: fallback?.content ?? "",
        writeBuffer: fallback?.content ?? "",
      };
    });
  }, []);

  const startNovel = useCallback(() => {
    setState((previous) => {
      const project: Project = {
        id: makeId("project"),
        title: "Untitled Novel",
        createdAt: Date.now(),
      };
      const chapter: WriterDocument = {
        id: makeId("doc"),
        title: "Chapter 1",
        projectId: project.id,
        docType: "chapter",
        content: "",
        position: 1,
        updatedAt: Date.now(),
      };

      return {
        ...previous,
        mode: "novel",
        projects: [...previous.projects, project],
        documents: [...previous.documents, chapter],
        activeProjectId: project.id,
        activeDocumentId: chapter.id,
        content: "",
        writeBuffer: "",
      };
    });
  }, []);

  const addChapter = useCallback((projectId: string) => {
    setState((previous) => {
      const chapters = chaptersInProject(previous.documents, projectId);
      const chapter: WriterDocument = {
        id: makeId("doc"),
        title: nextChapterTitle(previous.documents, projectId),
        projectId,
        docType: "chapter",
        content: "",
        position: chapters.length + 1,
        updatedAt: Date.now(),
      };

      return {
        ...previous,
        mode: "novel",
        documents: [...previous.documents, chapter],
        activeProjectId: projectId,
        activeDocumentId: chapter.id,
        content: "",
        writeBuffer: "",
      };
    });
  }, []);

  const openJournal = useCallback((date: string) => {
    setState((previous) => {
      const entry = journalEntryFor(previous.journal, date);
      const journal = entry
        ? previous.journal
        : upsertJournalEntry(previous.journal, date, "", Date.now());
      const wasJournal = previous.mode === "journal";

      return {
        ...previous,
        mode: "journal",
        writeBuffer: wasJournal ? previous.writeBuffer : previous.content,
        activeJournalDate: date,
        content: entry?.content ?? "",
        journal,
      };
    });
  }, []);

  const shiftJournal = useCallback((days: number) => {
    setState((previous) => {
      const date = shiftDateKey(previous.activeJournalDate, days);
      const entry = journalEntryFor(previous.journal, date);
      return {
        ...previous,
        mode: "journal",
        activeJournalDate: date,
        content: entry?.content ?? "",
        journal: entry
          ? previous.journal
          : upsertJournalEntry(previous.journal, date, "", Date.now()),
      };
    });
  }, []);

  const toggleHighlight = useCallback((key: keyof HighlightConfig) => {
    setState((previous) => {
      const { settings } = previous;
      if (settings.solo === key) {
        return { ...previous, settings: { ...settings, solo: null } };
      }
      if (settings.solo) {
        return { ...previous, settings: { ...settings, solo: key } };
      }
      return {
        ...previous,
        settings: {
          ...settings,
          highlight: { ...settings.highlight, [key]: !settings.highlight[key] },
        },
      };
    });
  }, []);

  const setSolo = useCallback((key: keyof HighlightConfig | null) => {
    setState((previous) => ({ ...previous, settings: { ...previous.settings, solo: key } }));
  }, []);

  const cycleFocusMode = useCallback(() => {
    setState((previous) => {
      const index = FOCUS_ORDER.indexOf(previous.settings.focusMode);
      const focusMode = FOCUS_ORDER[(index + 1) % FOCUS_ORDER.length]!;
      return { ...previous, settings: { ...previous.settings, focusMode } };
    });
  }, []);

  const togglePlain = useCallback(() => {
    setState((previous) => ({
      ...previous,
      settings: {
        ...previous.settings,
        plain: !previous.settings.plain,
        // Plain mode and word-class color are mutually exclusive.
        solo: null,
      },
    }));
  }, []);

  const loadSample = useCallback(() => setContent(SAMPLE_TEXT), [setContent]);
  const clearPage = useCallback(() => setContent(""), [setContent]);

  const resetHighlights = useCallback(() => {
    setState((previous) => ({
      ...previous,
      settings: {
        ...previous.settings,
        highlight: DEFAULT_HIGHLIGHT_CONFIG,
        solo: null,
      },
    }));
  }, []);

  const theme = useMemo(() => getTheme(state.settings.themeId), [state.settings.themeId]);

  const activeDocument = useMemo(
    () => state.documents.find((document) => document.id === state.activeDocumentId) ?? null,
    [state.documents, state.activeDocumentId],
  );

  const activeProject = useMemo(
    () => state.projects.find((project) => project.id === state.activeProjectId) ?? null,
    [state.projects, state.activeProjectId],
  );

  const chapters = useMemo(
    () => chaptersInProject(state.documents, state.activeProjectId),
    [state.documents, state.activeProjectId],
  );

  const journalEntry = useMemo(
    () => journalEntryFor(state.journal, state.activeJournalDate) ?? null,
    [state.journal, state.activeJournalDate],
  );

  const value = useMemo<WriterContextValue>(
    () => ({
      hydrated,
      state,
      theme,
      mode: state.mode,
      settings: state.settings,
      content: state.content,
      activeDocument,
      activeProject,
      chapters,
      journalEntry,
      setContent,
      updateSettings,
      selectMode,
      openDocument,
      createDocument,
      deleteDocument,
      startNovel,
      addChapter,
      openJournal,
      shiftJournal,
      toggleHighlight,
      setSolo,
      cycleFocusMode,
      togglePlain,
      loadSample,
      clearPage,
      resetHighlights,
    }),
    [
      hydrated,
      state,
      theme,
      activeDocument,
      activeProject,
      chapters,
      journalEntry,
      setContent,
      updateSettings,
      selectMode,
      openDocument,
      createDocument,
      deleteDocument,
      startNovel,
      addChapter,
      openJournal,
      shiftJournal,
      toggleHighlight,
      setSolo,
      cycleFocusMode,
      togglePlain,
      loadSample,
      clearPage,
      resetHighlights,
    ],
  );

  return <WriterContext.Provider value={value}>{children}</WriterContext.Provider>;
}

export function useWriter(): WriterContextValue {
  const value = useContext(WriterContext);
  if (!value) throw new Error("useWriter must be used inside WriterProvider");
  return value;
}
