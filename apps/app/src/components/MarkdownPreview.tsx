import {
  type InlineRun,
  type MarkdownBlock,
  type RisoTheme,
  parseMarkdown,
} from "@clean-writer/core";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";

type MarkdownPreviewProps = {
  content: string;
  theme: RisoTheme;
  fontFamily: string;
};

const HEADING_SIZE: Record<1 | 2 | 3 | 4, number> = { 1: 26, 2: 22, 3: 19, 4: 17 };

function Runs({
  runs,
  theme,
  style,
}: {
  runs: InlineRun[];
  theme: RisoTheme;
  style?: object;
}) {
  return (
    <Text style={[{ color: theme.text, fontSize: 16, lineHeight: 26 }, style]}>
      {runs.map((run, index) => (
        <Text
          key={`${index}-${run.text.slice(0, 4)}`}
          style={{
            fontWeight: run.styles.includes("bold") ? "700" : "400",
            fontStyle: run.styles.includes("italic") ? "italic" : "normal",
            textDecorationLine: run.styles.includes("strike") ? "line-through" : "none",
            color: run.styles.includes("link") ? theme.accent : theme.text,
            backgroundColor: run.styles.includes("code") ? `${theme.text}0d` : "transparent",
            fontFamily: run.styles.includes("code") ? UI_FONT : undefined,
            fontSize: run.styles.includes("code") ? 14 : undefined,
          }}
        >
          {run.text}
        </Text>
      ))}
    </Text>
  );
}

/**
 * Preview: the same Markdown grammar the web app renders, set in the reader's
 * chosen page face. This is the only surface where heading sizes change — the
 * editable page keeps one type size so the transparent input never drifts.
 */
export function MarkdownPreview({ content, theme, fontFamily }: MarkdownPreviewProps) {
  const blocks = useMemo(() => parseMarkdown(content), [content]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.measure}>
        {blocks.length === 0 && (
          <Text style={[styles.empty, { color: theme.text }]}>Nothing to preview yet.</Text>
        )}

        {blocks.map((block, index) => (
          <Block
            key={`${block.type}-${index}`}
            block={block}
            theme={theme}
            fontFamily={fontFamily}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function Block({
  block,
  theme,
  fontFamily,
}: {
  block: MarkdownBlock;
  theme: RisoTheme;
  fontFamily: string;
}) {
  switch (block.type) {
    case "heading":
      return (
        <Text
          style={{
            fontFamily,
            color: theme.text,
            fontSize: HEADING_SIZE[block.level],
            lineHeight: HEADING_SIZE[block.level] * 1.35,
            fontWeight: "700",
            marginTop: block.level === 1 ? 8 : 20,
            marginBottom: 8,
          }}
        >
          {block.runs.map((run) => run.text).join("")}
        </Text>
      );
    case "quote":
      return (
        <View style={[styles.quote, { borderLeftColor: theme.accent }]}>
          <Runs
            runs={block.runs}
            theme={theme}
            style={{ fontFamily, fontStyle: "italic", opacity: 0.85 }}
          />
        </View>
      );
    case "list":
      return (
        <View style={styles.list}>
          {block.items.map((item, index) => (
            <View key={index} style={styles.listRow}>
              <Text style={[styles.bullet, { color: theme.accent }]}>
                {block.ordered ? `${index + 1}.` : "—"}
              </Text>
              <View style={styles.listBody}>
                <Runs runs={item} theme={theme} style={{ fontFamily }} />
              </View>
            </View>
          ))}
        </View>
      );
    case "todo":
      return (
        <View style={styles.listRow}>
          <Text style={[styles.bullet, { color: block.checked ? theme.accent : theme.text }]}>
            {block.checked ? "☑" : "☐"}
          </Text>
          <View style={styles.listBody}>
            <Runs
              runs={block.runs}
              theme={theme}
              style={{
                fontFamily,
                opacity: block.checked ? 0.4 : 1,
                textDecorationLine: block.checked ? "line-through" : "none",
              }}
            />
          </View>
        </View>
      );
    case "code":
      return (
        <View
          style={[
            styles.code,
            { backgroundColor: `${theme.text}0a`, borderColor: `${theme.text}14` },
          ]}
        >
          <Text style={[styles.codeText, { color: theme.text }]}>{block.text}</Text>
        </View>
      );
    case "rule":
      return <View style={[styles.rule, { backgroundColor: `${theme.text}1f` }]} />;
    default:
      return (
        <View style={styles.paragraph}>
          <Runs runs={block.runs} theme={theme} style={{ fontFamily }} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 34,
    paddingTop: 12,
    paddingBottom: 132,
  },
  measure: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  paragraph: {
    marginBottom: 14,
  },
  quote: {
    borderLeftWidth: 2,
    paddingLeft: 14,
    marginBottom: 14,
  },
  list: {
    marginBottom: 10,
    gap: 6,
  },
  listRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 6,
  },
  bullet: {
    fontFamily: UI_FONT,
    fontSize: 13,
    lineHeight: 26,
    minWidth: 16,
  },
  listBody: {
    flex: 1,
  },
  code: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9,
    padding: 12,
    marginBottom: 14,
  },
  codeText: {
    fontFamily: UI_FONT,
    fontSize: 12,
    lineHeight: 18,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 18,
  },
  empty: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    opacity: 0.35,
  },
});
