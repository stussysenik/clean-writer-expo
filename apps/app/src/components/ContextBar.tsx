import {
  MODE_CONFIG,
  type RisoTheme,
  type WorkstationMode,
  type WriterDocument,
  formatJournalDate,
  relativeDayLabel,
  todayKey,
} from "@clean-writer/core";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { Icon } from "./Icon";

type JournalBarProps = {
  theme: RisoTheme;
  date: string;
  onShift: (days: number) => void;
  onToday: () => void;
};

export function JournalBar({ theme, date, onShift, onToday }: JournalBarProps) {
  const isToday = date === todayKey();
  const accent = MODE_CONFIG.journal.defaultColor ?? theme.accent;

  return (
    <View style={styles.journalRow}>
      <Pressable
        accessibilityLabel="Previous day"
        hitSlop={8}
        onPress={() => onShift(-1)}
        style={styles.chevron}
      >
        <Icon name="chevron-left" size={18} color={theme.text} />
      </Pressable>

      <View style={styles.journalCenter}>
        <Text style={[styles.journalDate, { color: theme.text }]}>{formatJournalDate(date)}</Text>
        <Text style={[styles.journalHint, { color: accent }]}>
          {isToday ? "Today's entry" : relativeDayLabel(date)}
        </Text>
      </View>

      {!isToday ? (
        <Pressable
          accessibilityLabel="Jump to today"
          hitSlop={8}
          onPress={onToday}
          style={styles.today}
        >
          <Text style={[styles.todayLabel, { color: accent }]}>Today</Text>
        </Pressable>
      ) : (
        <View style={styles.today} />
      )}

      <Pressable
        accessibilityLabel="Next day"
        hitSlop={8}
        onPress={() => onShift(1)}
        style={styles.chevron}
      >
        <Icon name="chevron-right" size={18} color={theme.text} />
      </Pressable>
    </View>
  );
}

type ChapterSpineProps = {
  theme: RisoTheme;
  chapters: WriterDocument[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onAdd: () => void;
  onStartNovel: () => void;
};

/** The novel's table of contents, the web app's chapter spine made horizontal. */
export function ChapterSpine({
  theme,
  chapters,
  activeId,
  onOpen,
  onAdd,
  onStartNovel,
}: ChapterSpineProps) {
  const accent = MODE_CONFIG.novel.defaultColor ?? theme.accent;

  if (chapters.length === 0) {
    return (
      <Pressable
        onPress={onStartNovel}
        style={[styles.startNovel, { borderColor: `${theme.text}1f` }]}
        accessibilityRole="button"
      >
        <Icon name="novel" size={16} color={accent} />
        <Text style={[styles.startNovelLabel, { color: theme.text }]}>Start a novel</Text>
      </Pressable>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.spine}
      keyboardShouldPersistTaps="always"
    >
      {chapters.map((chapter, index) => {
        const active = chapter.id === activeId;
        return (
          <Pressable
            key={chapter.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onOpen(chapter.id)}
            style={[
              styles.chapter,
              {
                borderColor: active ? accent : `${theme.text}1f`,
                backgroundColor: active ? `${accent}14` : "transparent",
              },
            ]}
          >
            <Text style={[styles.chapterIndex, { color: active ? accent : theme.text }]}>
              {String(index + 1).padStart(2, "0")}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.chapterTitle, { color: theme.text, opacity: active ? 1 : 0.55 }]}
            >
              {chapter.title}
            </Text>
          </Pressable>
        );
      })}

      <Pressable
        accessibilityLabel="Add chapter"
        onPress={onAdd}
        style={[styles.addChapter, { borderColor: `${theme.text}1f` }]}
      >
        <Icon name="plus" size={14} color={theme.text} />
      </Pressable>
    </ScrollView>
  );
}

type ModeCaptionProps = {
  theme: RisoTheme;
  mode: WorkstationMode;
  title: string;
};

/** A single quiet line naming the current surface. */
export function ModeCaption({ theme, mode, title }: ModeCaptionProps) {
  return (
    <View style={styles.caption}>
      <Text style={[styles.captionLabel, { color: theme.text }]}>{MODE_CONFIG[mode].label}</Text>
      <Text numberOfLines={1} style={[styles.captionTitle, { color: theme.text }]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  journalRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 4,
    gap: 6,
  },
  chevron: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  journalCenter: {
    flex: 1,
    alignItems: "center",
  },
  journalDate: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    opacity: 0.8,
  },
  journalHint: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 3,
  },
  today: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  todayLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  spine: {
    paddingHorizontal: 34,
    paddingVertical: 6,
    gap: 8,
    alignItems: "center",
  },
  chapter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9,
    paddingHorizontal: 10,
    height: 36,
    maxWidth: 190,
  },
  chapterIndex: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 0.5,
    opacity: 0.6,
  },
  chapterTitle: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 0.4,
    flexShrink: 1,
  },
  addChapter: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  startNovel: {
    marginHorizontal: 34,
    marginVertical: 6,
    height: 40,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startNovelLabel: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    opacity: 0.7,
  },
  caption: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    paddingHorizontal: 34,
    paddingBottom: 2,
  },
  captionLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    opacity: 0.35,
  },
  captionTitle: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 0.6,
    opacity: 0.55,
    flexShrink: 1,
  },
});
