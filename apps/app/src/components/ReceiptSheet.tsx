import {
  type RisoTheme,
  SYNTAX_CATEGORIES,
  countTypeOccurrences,
  readingMinutes,
  summarize,
  tokenize,
} from "@clean-writer/core";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Sheet } from "./Sheet";

type ReceiptSheetProps = {
  visible: boolean;
  onClose: () => void;
  theme: RisoTheme;
};

/** The word-count receipt: a printed tally of what the draft is made of. */
export function ReceiptSheet({ visible, onClose, theme }: ReceiptSheetProps) {
  const { content, mode } = useWriter();
  const stats = useMemo(() => summarize(content), [content]);
  const tokens = useMemo(() => tokenize(content), [content]);
  const minutes = readingMinutes(stats.words);

  const breakdown = SYNTAX_CATEGORIES.map((category) => ({
    ...category,
    count: countTypeOccurrences(tokens, category.key),
    ink: theme.highlight[category.type],
  })).filter((category) => category.count > 0);

  return (
    <Sheet visible={visible} onClose={onClose} title="Receipt" theme={theme}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.total}>
          <Text style={[styles.totalCount, { color: theme.text }]}>{stats.words}</Text>
          <View>
            <Text style={[styles.totalLabel, { color: theme.text }]}>words</Text>
            <Text style={[styles.totalMode, { color: theme.accent }]}>{mode}</Text>
          </View>
        </View>

        <Text style={[styles.dashes, { color: theme.text }]}>- - - - - - - - - - - - - - -</Text>

        <View style={styles.rows}>
          <Row theme={theme} label="Words" value={String(stats.words)} />
          <Row theme={theme} label="Characters" value={String(stats.characters)} />
          <Row theme={theme} label="Lines" value={String(stats.lines)} />
          <Row theme={theme} label="Reading" value={`${minutes} min`} />
        </View>

        {breakdown.length > 0 && (
          <>
            <Text style={[styles.section, { color: theme.text }]}>By word class</Text>
            <View style={styles.rows}>
              {breakdown.map((category) => (
                <View key={category.key} style={styles.row}>
                  <View style={[styles.dot, { backgroundColor: category.ink }]} />
                  <Text style={[styles.rowLabel, { color: theme.text }]}>{category.label}</Text>
                  <Text style={[styles.rowValue, { color: theme.text }]}>{category.count}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.footer, { color: theme.text }]}>
          {stats.words === 0
            ? "Nothing counted yet. Begin."
            : `${stats.words} words, ${stats.characters} characters, ${stats.lines} lines.`}
        </Text>
      </ScrollView>
    </Sheet>
  );
}

function Row({ theme, label, value }: { theme: RisoTheme; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: theme.text }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  total: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingTop: 4,
    paddingBottom: 14,
  },
  totalCount: {
    fontFamily: UI_FONT,
    fontSize: 56,
    fontWeight: "700",
    letterSpacing: -3.4,
    lineHeight: 56,
  },
  totalLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: "uppercase",
    opacity: 0.45,
    marginBottom: 4,
  },
  totalMode: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    opacity: 0.7,
  },
  dashes: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 2,
    opacity: 0.22,
    overflow: "hidden",
  },
  rows: {
    paddingVertical: 10,
    gap: 9,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  rowLabel: {
    flex: 1,
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    opacity: 0.55,
  },
  rowValue: {
    fontFamily: UI_FONT,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
    opacity: 0.85,
  },
  section: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    opacity: 0.3,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  footer: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 0.4,
    opacity: 0.35,
    marginTop: 16,
    marginBottom: 8,
    lineHeight: 14,
  },
});
