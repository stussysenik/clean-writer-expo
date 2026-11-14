import {
  applyStrikethrough,
  hasStrikethroughBlocks,
  removeStrikethroughBlocks,
  summarize,
  todayKey,
} from "@clean-writer/core";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type TextInputInstance,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Chrome } from "../components/Chrome";
import { type CommandItem, CommandPalette } from "../components/CommandPalette";
import { ConfirmSheet } from "../components/ConfirmSheet";
import { ChapterSpine, JournalBar } from "../components/ContextBar";
import { DocumentsDrawer } from "../components/DocumentsDrawer";
import { Editor, type SelectionRange } from "../components/Editor";
import { MarkdownPreview } from "../components/MarkdownPreview";
import { ModeRail } from "../components/ModeRail";
import { ReceiptSheet } from "../components/ReceiptSheet";
import { SettingsSheet } from "../components/SettingsSheet";
import { SyntaxSheet } from "../components/SyntaxSheet";
import { Toast } from "../components/Toast";
import { Toolbar } from "../components/Toolbar";
import { EDITOR_FONT_FAMILY } from "../lib/fonts";
import { useKeyboardVisible } from "../lib/useKeyboardVisible";
import { useWriter } from "../state/WriterProvider";

type SheetName = "syntax" | "receipt" | "settings" | "commands" | null;
type ConfirmKind = "clear" | "sample" | null;

export function WriterScreen() {
  const {
    hydrated,
    theme,
    mode,
    settings,
    content,
    setContent,
    updateSettings,
    selectMode,
    createDocument,
    openDocument,
    startNovel,
    addChapter,
    activeProject,
    chapters,
    state,
    openJournal,
    shiftJournal,
    cycleFocusMode,
    togglePlain,
    loadSample,
    clearPage,
  } = useWriter();

  const [sheet, setSheet] = useState<SheetName>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const [preview, setPreview] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selection, setSelection] = useState<SelectionRange>({ start: 0, end: 0 });
  const inputRef = useRef<TextInputInstance | null>(null);
  const keyboardVisible = useKeyboardVisible();

  const words = useMemo(() => summarize(content).words, [content]);
  const struck = useMemo(() => hasStrikethroughBlocks(content), [content]);
  const fontFamily = EDITOR_FONT_FAMILY[settings.fontId];
  const background = settings.plain ? "#FFFFFF" : theme.background;

  const handleStrike = useCallback(() => {
    if (preview) return;
    if (selection.start === selection.end) {
      setToast("Select text to strike");
      return;
    }
    setContent(applyStrikethrough(content, selection.start, selection.end));
  }, [content, preview, selection, setContent]);

  const handleClean = useCallback(() => {
    if (!struck) return;
    setContent(removeStrikethroughBlocks(content));
    setToast("Struck text removed");
  }, [content, setContent, struck]);

  const handleExport = useCallback(async () => {
    try {
      // Web keeps the download the source app has; native opens the share sheet.
      if (Platform.OS === "web") {
        const blob = new Blob([content], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "clean-writer.md";
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        setToast("Exported clean-writer.md");
        return;
      }

      const directory = FileSystem.cacheDirectory ?? "";
      const uri = `${directory}clean-writer.md`;
      await FileSystem.writeAsStringAsync(uri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "text/markdown",
          dialogTitle: "Export clean-writer.md",
        });
      }
      setToast("Exported clean-writer.md");
    } catch (error) {
      console.warn("Export failed", error);
      setToast("Export unavailable");
    }
  }, [content]);

  const openMode = useCallback(
    (next: "write" | "journal" | "novel") => {
      setPreview(false);
      selectMode(next);
    },
    [selectMode],
  );

  const commands = useMemo<CommandItem[]>(() => {
    return [
      {
        id: "view-preview",
        label: preview ? "Back to editing" : "Preview markdown",
        category: "View",
        action: () => setPreview((value) => !value),
      },
      {
        id: "view-plain",
        label: settings.plain ? "Exit plain mode" : "Plain text mode",
        category: "View",
        action: togglePlain,
      },
      {
        id: "view-focus",
        label: `Cycle focus mode (${settings.focusMode})`,
        category: "View",
        action: cycleFocusMode,
      },
      {
        id: "mode-write",
        label: "Switch to Write",
        category: "View",
        keywords: ["document", "home", "default"],
        action: () => openMode("write"),
      },
      {
        id: "mode-journal",
        label: mode === "journal" ? "Leave Journal" : "Journal: today",
        category: "View",
        keywords: ["diary", "daily", "entry", "log", "date"],
        action: () => openJournal(todayKey()),
      },
      {
        id: "mode-novel",
        label: mode === "novel" ? "Leave Novel" : "Novel mode",
        category: "View",
        keywords: ["book", "chapter", "long-form", "zen"],
        action: () => (activeProject ? openMode("novel") : startNovel()),
      },
      {
        id: "edit-strike",
        label: "Strikethrough selection",
        category: "Editing",
        action: handleStrike,
      },
      {
        id: "edit-clean",
        label: "Clean struck text",
        category: "Editing",
        action: handleClean,
      },
      { id: "edit-export", label: "Export markdown", category: "Editing", action: handleExport },
      {
        id: "edit-clear",
        label: "Clear page",
        category: "Editing",
        action: () => setConfirm("clear"),
      },
      {
        id: "edit-sample",
        label: "Load sample text",
        category: "Editing",
        action: () => setConfirm("sample"),
      },
      {
        id: "doc-new",
        label: "New document",
        category: "Documents",
        keywords: ["create", "add", "page"],
        action: () => createDocument(),
      },
      {
        id: "doc-drawer",
        label: "Open documents",
        category: "Documents",
        keywords: ["sidebar", "journal", "novel", "list"],
        action: () => setDrawerOpen(true),
      },
      {
        id: "doc-novel",
        label: "New novel",
        category: "Documents",
        keywords: ["project", "chapters", "book"],
        action: startNovel,
      },
      {
        id: "theme-syntax",
        label: "Theme: Syntax",
        category: "Theme",
        action: () => updateSettings({ themeId: "syntax" }),
      },
      {
        id: "theme-paper",
        label: "Theme: Paper",
        category: "Theme",
        action: () => updateSettings({ themeId: "paper" }),
      },
      {
        id: "theme-settings",
        label: "Typography & settings",
        category: "Theme",
        action: () => setSheet("settings"),
      },
      {
        id: "syntax-panel",
        label: "Syntax panel",
        category: "UI",
        action: () => setSheet("syntax"),
      },
      {
        id: "receipt",
        label: "Word-count receipt",
        category: "UI",
        action: () => setSheet("receipt"),
      },
      {
        id: "font-size-up",
        label: "Larger type",
        category: "Typography",
        action: () =>
          updateSettings({
            fontSizeOffset: Math.min(8, settings.fontSizeOffset + 1),
          }),
      },
      {
        id: "font-size-down",
        label: "Smaller type",
        category: "Typography",
        action: () =>
          updateSettings({
            fontSizeOffset: Math.max(-8, settings.fontSizeOffset - 1),
          }),
      },
    ];
  }, [
    activeProject,
    cycleFocusMode,
    handleClean,
    handleExport,
    handleStrike,
    createDocument,
    mode,
    openJournal,
    openMode,
    preview,
    settings.focusMode,
    settings.fontSizeOffset,
    settings.plain,
    startNovel,
    togglePlain,
    updateSettings,
  ]);

  if (!hydrated) {
    return <View style={[styles.safe, { backgroundColor: background }]} />;
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]} edges={["top"]}>
      <Chrome
        theme={theme}
        onOpenSettings={() => setSheet("settings")}
        onOpenSyntax={() => setSheet("syntax")}
        onOpenCommands={() => setSheet("commands")}
      />

      {mode === "journal" && !preview && (
        <JournalBar
          theme={theme}
          date={state.activeJournalDate}
          onShift={shiftJournal}
          onToday={() => openJournal(todayKey())}
        />
      )}

      {mode === "novel" && !preview && (
        <ChapterSpine
          theme={theme}
          chapters={chapters}
          activeId={state.activeDocumentId}
          onOpen={openDocument}
          onAdd={() => (activeProject ? addChapter(activeProject.id) : startNovel())}
          onStartNovel={startNovel}
        />
      )}

      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {preview ? (
          <MarkdownPreview content={content} theme={theme} fontFamily={fontFamily} />
        ) : (
          <Editor
            content={content}
            onChangeText={setContent}
            onSelectionChange={setSelection}
            theme={theme}
            mode={mode}
            settings={settings}
            fontFamily={fontFamily}
            inputRef={inputRef}
            onBlockedEdit={() => setToast("Deletion is off — strike it, then clean")}
          />
        )}
      </KeyboardAvoidingView>

      <ModeRail
        theme={theme}
        onOpenDocuments={() => setDrawerOpen(true)}
        top={mode === "journal" ? 194 : mode === "novel" ? 196 : 152}
      />

      {!keyboardVisible && (
        <Toolbar
          theme={theme}
          preview={preview}
          focusMode={settings.focusMode}
          plain={settings.plain}
          wordCount={words}
          hasStruck={struck}
          dimmed={false}
          onTogglePreview={() => setPreview((value) => !value)}
          onStrike={handleStrike}
          onClean={handleClean}
          onExport={handleExport}
          onCycleFocus={cycleFocusMode}
          onOpenReceipt={() => setSheet("receipt")}
          onOpenCommands={() => setSheet("commands")}
        />
      )}

      <SyntaxSheet visible={sheet === "syntax"} onClose={() => setSheet(null)} theme={theme} />
      <ReceiptSheet visible={sheet === "receipt"} onClose={() => setSheet(null)} theme={theme} />
      <SettingsSheet visible={sheet === "settings"} onClose={() => setSheet(null)} theme={theme} />
      <CommandPalette
        visible={sheet === "commands"}
        onClose={() => setSheet(null)}
        commands={commands}
        theme={theme}
      />
      <DocumentsDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} theme={theme} />

      <ConfirmSheet
        visible={confirm === "clear"}
        title="Clear the page?"
        message="Every word on this page goes away. There is no undo."
        confirmLabel="Clear page"
        destructive
        theme={theme}
        onConfirm={() => {
          clearPage();
          setToast("Page cleared");
        }}
        onClose={() => setConfirm(null)}
      />
      <ConfirmSheet
        visible={confirm === "sample"}
        title="Load sample text?"
        message="This replaces the page with the excerpt from The Little Prince. Your current text is lost."
        confirmLabel="Load sample"
        destructive
        theme={theme}
        onConfirm={() => {
          loadSample();
          setToast("Sample loaded");
        }}
        onClose={() => setConfirm(null)}
      />

      <Toast message={toast} theme={theme} onDismiss={() => setToast(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
});
