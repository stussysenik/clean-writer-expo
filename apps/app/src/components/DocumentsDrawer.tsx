import {
  MODE_CONFIG,
  type RisoTheme,
  formatShortDate,
  relativeDayLabel,
  summarize,
} from "@clean-writer/core";
import { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Icon } from "./Icon";

type DocumentsDrawerProps = {
  visible: boolean;
  onClose: () => void;
  theme: RisoTheme;
};

function SectionLabel({ theme, children }: { theme: RisoTheme; children: string }) {
  return <Text style={[styles.sectionLabel, { color: theme.text }]}>{children}</Text>;
}

/**
 * The documents sidebar, now a drawer. Same three stores as the web app:
 * documents, dated journal entries, and novels (projects of chapters).
 */
export function DocumentsDrawer({ visible, onClose, theme }: DocumentsDrawerProps) {
  const insets = useSafeAreaInsets();
  const translateX = useRef(new Animated.Value(-380)).current;
  const {
    state,
    openDocument,
    createDocument,
    deleteDocument,
    startNovel,
    addChapter,
    openJournal,
  } = useWriter();

  useEffect(() => {
    if (!visible) return;
    translateX.setValue(-380);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, translateX]);

  const documents = state.documents.filter((document) => !document.projectId);
  const journalEntries = state.journal
    .filter((entry) => entry.content.trim().length > 0)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 8);

  const confirmDelete = (id: string, title: string) => {
    Alert.alert(`Delete “${title || "Untitled"}”?`, "The text is removed from this device.", [
      { text: "Keep", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteDocument(id) },
    ]);
  };

  const open = (id: string) => {
    openDocument(id);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable accessibilityLabel="Close documents" style={styles.scrim} onPress={onClose} />

        <Animated.View
          style={[
            styles.panel,
            {
              backgroundColor: theme.background,
              paddingTop: insets.top + 8,
              paddingBottom: insets.bottom,
              transform: [{ translateX }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Documents</Text>
            <Pressable
              accessibilityLabel="Close"
              hitSlop={12}
              onPress={onClose}
              style={styles.close}
            >
              <Icon name="close" size={20} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                createDocument();
                onClose();
              }}
              style={({ pressed }) => [
                styles.newRow,
                {
                  borderColor: `${theme.text}26`,
                  backgroundColor: pressed ? `${theme.text}0a` : "transparent",
                },
              ]}
            >
              <Icon name="plus" size={15} color={theme.accent} />
              <Text style={[styles.newLabel, { color: theme.accent }]}>New document</Text>
            </Pressable>

            <SectionLabel theme={theme}>Pages</SectionLabel>
            {documents.length === 0 && (
              <Text style={[styles.empty, { color: theme.text }]}>
                No pages yet. Begin one above.
              </Text>
            )}
            {documents.map((document) => {
              const active = document.id === state.activeDocumentId && state.mode !== "journal";
              return (
                <Pressable
                  key={document.id}
                  accessibilityRole="button"
                  onPress={() => open(document.id)}
                  onLongPress={() => confirmDelete(document.id, document.title)}
                  style={[styles.row, active ? { backgroundColor: `${theme.accent}14` } : null]}
                >
                  {active && <View style={[styles.spine, { backgroundColor: theme.accent }]} />}
                  <View style={styles.rowText}>
                    <Text
                      numberOfLines={1}
                      style={[styles.rowTitle, { color: theme.text, opacity: active ? 1 : 0.8 }]}
                    >
                      {document.title || "Untitled"}
                    </Text>
                    <Text style={[styles.rowMeta, { color: theme.text }]}>
                      {summarize(document.content).words} words
                    </Text>
                  </View>
                  <Pressable
                    accessibilityLabel={`Delete ${document.title}`}
                    hitSlop={8}
                    onPress={() => confirmDelete(document.id, document.title)}
                    style={styles.trash}
                  >
                    <Icon name="trash" size={14} color={theme.text} />
                  </Pressable>
                </Pressable>
              );
            })}

            <SectionLabel theme={theme}>Journal</SectionLabel>
            {journalEntries.length === 0 && (
              <Text style={[styles.empty, { color: theme.text }]}>No dated entries yet.</Text>
            )}
            {journalEntries.map((entry) => {
              const active = state.mode === "journal" && state.activeJournalDate === entry.date;
              return (
                <Pressable
                  key={entry.date}
                  accessibilityRole="button"
                  onPress={() => {
                    openJournal(entry.date);
                    onClose();
                  }}
                  style={[styles.row, active ? { backgroundColor: `${theme.accent}14` } : null]}
                >
                  {active && (
                    <View
                      style={[
                        styles.spine,
                        { backgroundColor: MODE_CONFIG.journal.defaultColor ?? theme.accent },
                      ]}
                    />
                  )}
                  <View style={styles.rowText}>
                    <Text
                      style={[styles.rowTitle, { color: theme.text, opacity: active ? 1 : 0.8 }]}
                    >
                      {relativeDayLabel(entry.date)}
                    </Text>
                    <Text numberOfLines={1} style={[styles.rowPreview, { color: theme.text }]}>
                      {entry.content.trim().replace(/\s+/g, " ").slice(0, 60)}
                    </Text>
                  </View>
                  <Text style={[styles.rowMeta, { color: theme.text }]}>
                    {formatShortDate(entry.date)}
                  </Text>
                </Pressable>
              );
            })}

            <SectionLabel theme={theme}>Novels</SectionLabel>
            {state.projects.length === 0 && (
              <Text style={[styles.empty, { color: theme.text }]}>
                A novel is a project of ordered chapters.
              </Text>
            )}
            {state.projects.map((project) => {
              const chapters = state.documents
                .filter((document) => document.projectId === project.id)
                .sort((a, b) => a.position - b.position);
              return (
                <View key={project.id} style={styles.project}>
                  <View style={styles.projectHead}>
                    <Icon
                      name="novel"
                      size={14}
                      color={MODE_CONFIG.novel.defaultColor ?? theme.accent}
                    />
                    <Text style={[styles.projectTitle, { color: theme.text }]}>
                      {project.title}
                    </Text>
                  </View>
                  {chapters.map((chapter, index) => (
                    <Pressable
                      key={chapter.id}
                      accessibilityRole="button"
                      onPress={() => open(chapter.id)}
                      style={styles.chapterRow}
                    >
                      <Text style={[styles.chapterIndex, { color: theme.text }]}>
                        {String(index + 1).padStart(2, "0")}
                      </Text>
                      <Text numberOfLines={1} style={[styles.chapterTitle, { color: theme.text }]}>
                        {chapter.title}
                      </Text>
                    </Pressable>
                  ))}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      addChapter(project.id);
                      onClose();
                    }}
                    style={styles.addChapter}
                  >
                    <Icon name="plus" size={12} color={theme.text} />
                    <Text style={[styles.addChapterLabel, { color: theme.text }]}>Chapter</Text>
                  </Pressable>
                </View>
              );
            })}

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                startNovel();
                onClose();
              }}
              style={({ pressed }) => [
                styles.newRow,
                {
                  borderColor: `${theme.text}26`,
                  backgroundColor: pressed ? `${theme.text}0a` : "transparent",
                  marginTop: 6,
                },
              ]}
            >
              <Icon name="plus" size={15} color={theme.text} />
              <Text style={[styles.newLabel, { color: theme.text }]}>New novel</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(20,16,12,0.28)",
  },
  panel: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "86%",
    maxWidth: 360,
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: "#211e1a",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 56,
  },
  title: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: "uppercase",
    opacity: 0.6,
  },
  close: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingBottom: 32,
  },
  newRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9,
    height: 42,
    marginBottom: 18,
  },
  newLabel: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  sectionLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    opacity: 0.28,
    marginTop: 8,
    marginBottom: 6,
  },
  empty: {
    fontFamily: UI_FONT,
    fontSize: 9,
    lineHeight: 14,
    opacity: 0.3,
    paddingVertical: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    borderRadius: 9,
    paddingHorizontal: 10,
    marginHorizontal: -4,
    gap: 8,
  },
  spine: {
    width: 3,
    height: 18,
    borderRadius: 1.5,
    marginLeft: -8,
    marginRight: 2,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: UI_FONT,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  rowMeta: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    opacity: 0.32,
    marginTop: 2,
  },
  rowPreview: {
    fontFamily: UI_FONT,
    fontSize: 9,
    opacity: 0.32,
    marginTop: 2,
  },
  trash: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.28,
  },
  project: {
    marginBottom: 10,
  },
  projectHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  projectTitle: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 0.3,
    opacity: 0.75,
  },
  chapterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 24,
    paddingRight: 8,
    minHeight: 38,
  },
  chapterIndex: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 0.5,
    opacity: 0.3,
  },
  chapterTitle: {
    fontFamily: UI_FONT,
    fontSize: 10,
    opacity: 0.6,
    flex: 1,
  },
  addChapter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 24,
    paddingVertical: 8,
  },
  addChapterLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    opacity: 0.35,
  },
});
