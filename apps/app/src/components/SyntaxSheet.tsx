import {
  type RisoTheme,
  SYNTAX_CATEGORIES,
  countTypeOccurrences,
  tokenize,
  withSolo,
} from "@clean-writer/core";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Sheet } from "./Sheet";

type SyntaxSheetProps = {
  visible: boolean;
  onClose: () => void;
  theme: RisoTheme;
};

/**
 * The unified syntax panel, folded into a sheet. Tapping a category toggles its
 * ink; holding soloes it, exactly like the web panel. Counts are occurrences,
 * not unique words, so the panel doubles as a live reading of the draft.
 */
export function SyntaxSheet({ visible, onClose, theme }: SyntaxSheetProps) {
  const { content, settings, toggleHighlight, setSolo, resetHighlights } = useWriter();
  const tokens = useMemo(() => tokenize(content), [content]);
  const active = useMemo(
    () => withSolo(settings.highlight, settings.solo),
    [settings.highlight, settings.solo],
  );

  return (
    <Sheet visible={visible} onClose={onClose} title="Syntax" theme={theme}>
      <Text style={[styles.intro, { color: theme.text }]}>
        Tap an ink to hide it. Hold to read one voice alone.
      </Text>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {SYNTAX_CATEGORIES.map((category) => {
          const count = countTypeOccurrences(tokens, category.key);
          const enabled = active[category.key];
          const soloed = settings.solo === category.key;
          const ink = theme.highlight[category.type];

          return (
            <Pressable
              key={category.key}
              accessibilityRole="button"
              accessibilityLabel={`${category.label}, ${count} occurrences`}
              accessibilityState={{ selected: soloed }}
              onPress={() => toggleHighlight(category.key)}
              onLongPress={() => setSolo(soloed ? null : category.key)}
              delayLongPress={320}
              style={[
                styles.chip,
                {
                  borderColor: soloed ? ink : `${theme.text}1a`,
                  backgroundColor: soloed ? `${ink}14` : "transparent",
                  opacity: enabled ? 1 : 0.34,
                },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: ink }]} />
              <View style={styles.chipText}>
                <Text style={[styles.chipLabel, { color: theme.text }]}>{category.label}</Text>
                <Text style={[styles.chipShort, { color: ink }]}>{category.short}</Text>
              </View>
              <Text style={[styles.count, { color: theme.text }]}>{count}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={[styles.soloNote, { color: theme.text }]}>
          {settings.solo
            ? `Solo · ${settings.solo} — tap the chip again to release`
            : settings.plain
              ? "Plain text is on; inks are hidden."
              : "All twelve inks follow the page."}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={resetHighlights}
          style={({ pressed }) => [
            styles.reset,
            {
              borderColor: `${theme.text}26`,
              backgroundColor: pressed ? `${theme.text}0d` : "transparent",
            },
          ]}
        >
          <Text style={[styles.resetLabel, { color: theme.text }]}>Reset inks</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 0.6,
    opacity: 0.5,
    marginBottom: 14,
    lineHeight: 16,
  },
  scroll: {
    flexGrow: 0,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    width: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 10,
    minHeight: 54,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  chipText: {
    flex: 1,
  },
  chipLabel: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  chipShort: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginTop: 2,
    opacity: 0.8,
  },
  count: {
    fontFamily: UI_FONT,
    fontSize: 13,
    fontWeight: "700",
    opacity: 0.45,
    fontVariant: ["tabular-nums"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  soloNote: {
    flex: 1,
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    opacity: 0.38,
    lineHeight: 13,
  },
  reset: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  resetLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    opacity: 0.65,
  },
});
