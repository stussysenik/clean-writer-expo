import {
  EDITOR_BOTTOM_RESERVE,
  type HighlightConfig,
  MEASURE,
  MODE_CONFIG,
  type RisoTheme,
  type WorkstationMode,
  categoryKeyFor,
  focusRangeAt,
  lineIndexForOffset,
  lineOffsets,
  pageFontSize,
  resolveEdit,
  struckRanges,
  tokenize,
  withSolo,
} from "@clean-writer/core";
import { type RefObject, useCallback, useMemo, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputSelectionChangeEvent,
  type TextLayoutEvent,
  View,
} from "react-native";
import type { Settings } from "../state/WriterProvider";

export type SelectionRange = { start: number; end: number };

type EditorProps = {
  content: string;
  onChangeText: (text: string) => void;
  onSelectionChange: (range: SelectionRange) => void;
  theme: RisoTheme;
  mode: WorkstationMode;
  settings: Settings;
  fontFamily: string;
  inputRef: RefObject<TextInputInstance | null>;
  scrollEnabled?: boolean;
  /** Called when the no-delete rule refuses a Backspace/Delete. */
  onBlockedEdit?: () => void;
};

type LineMetric = { text: string; y: number; height: number };

type Span = {
  text: string;
  color: string;
  dim: boolean;
  struck: boolean;
};

/** Golden-ratio sweet spot from the web app: the caret rests above centre. */
const SWEET_SPOT = 0.382;
const PAGE_TOP = 18;

const webOutline =
  Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as object) : undefined;

/**
 * The page.
 *
 * React Native's TextInput cannot render styled runs, so the highlighted page
 * is a measured `Text` backdrop with a transparent `TextInput` laid exactly on
 * top. Both share one style object, which is what keeps the caret aligned with
 * the colored words. Selection, caret color, focus dimming and typewriter
 * scrolling all derive from the same character offsets.
 */
export function Editor({
  content,
  onChangeText,
  onSelectionChange,
  theme,
  mode,
  settings,
  fontFamily,
  inputRef,
  scrollEnabled = true,
  onBlockedEdit,
}: EditorProps) {
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const lineMetrics = useRef<LineMetric[]>([]);
  const viewportHeight = useRef(0);
  const contentRef = useRef(content);
  const caretRef = useRef(0);
  const [textHeight, setTextHeight] = useState(0);
  const [inputHeight, setInputHeight] = useState(0);
  const [selection, setSelection] = useState<SelectionRange>({ start: 0, end: 0 });
  const selectionRef = useRef<SelectionRange>({ start: 0, end: 0 });
  const [forcedSelection, setForcedSelection] = useState<SelectionRange | null>(null);
  const blockedAt = useRef(0);

  contentRef.current = content;

  const activeHighlight = useMemo<HighlightConfig>(
    () => withSolo(settings.highlight, settings.solo),
    [settings.highlight, settings.solo],
  );

  const focusRange = useMemo(
    () =>
      settings.focusMode === "none"
        ? null
        : focusRangeAt(content, selection.end || selection.start, settings.focusMode),
    [content, selection.start, selection.end, settings.focusMode],
  );

  const spans = useMemo<Span[]>(() => {
    if (!content) return [];

    const tokens = tokenize(content);
    const struck = struckRanges(content);
    const spansOut: Span[] = [];
    let cursor = 0;

    const push = (text: string, start: number, color: string) => {
      if (!text) return;
      const end = start + text.length;
      const overlaps = struck.filter((range) => range.end > start && range.start < end);
      const pieces: { text: string; struck: boolean }[] = [];

      if (overlaps.length === 0) {
        pieces.push({ text, struck: false });
      } else {
        let pieceCursor = start;
        for (const range of overlaps) {
          const from = Math.max(start, range.start);
          const to = Math.min(end, range.end);
          if (from > pieceCursor) {
            pieces.push({ text: content.slice(pieceCursor, from), struck: false });
          }
          if (to > from) {
            pieces.push({ text: content.slice(from, to), struck: true });
          }
          pieceCursor = to;
        }
        if (pieceCursor < end) {
          pieces.push({ text: content.slice(pieceCursor, end), struck: false });
        }
      }

      let pieceStart = start;
      for (const piece of pieces) {
        if (!piece.text) continue;
        const pieceEnd = pieceStart + piece.text.length;
        spansOut.push({
          text: piece.text,
          color: piece.struck ? theme.strikethrough : color,
          dim:
            focusRange !== null && (pieceEnd <= focusRange.start || pieceStart >= focusRange.end),
          struck: piece.struck,
        });
        pieceStart = pieceEnd;
      }
    };

    for (const token of tokens) {
      if (token.start > cursor) {
        push(content.slice(cursor, token.start), cursor, theme.text);
      }

      let color = theme.text;
      if (!settings.plain && token.type) {
        const key = categoryKeyFor(token.type);
        if (activeHighlight[key]) color = theme.highlight[token.type];
      }

      push(token.text, token.start, color);
      cursor = token.end;
    }

    if (cursor < content.length) {
      push(content.slice(cursor), cursor, theme.text);
    }

    return spansOut;
  }, [content, theme, settings.plain, activeHighlight, focusRange]);

  const fontSize = pageFontSize(settings.fontSizeOffset);
  const leading = MODE_CONFIG[mode].lineHeight ?? settings.lineHeight;

  const pageStyle = useMemo(
    () => ({
      fontFamily,
      fontSize,
      lineHeight: Math.round(fontSize * leading),
      // Tracking is stored in em (matching the web app); RN wants points.
      letterSpacing: settings.letterSpacing * fontSize,
      color: theme.text,
      includeFontPadding: false,
      textAlignVertical: "top" as const,
    }),
    [fontFamily, fontSize, leading, settings.letterSpacing, theme.text],
  );

  const scrollToCaret = useCallback(
    (offset: number) => {
      if (!settings.typewriter) return;
      const scroller = scrollRef.current;
      const metrics = lineMetrics.current;
      if (!scroller || metrics.length === 0 || viewportHeight.current === 0) return;

      const ranges = lineOffsets(metrics, contentRef.current);
      const index = lineIndexForOffset(ranges, offset);
      const line = metrics[index];
      if (!line) return;

      const target = PAGE_TOP + line.y + line.height / 2 - viewportHeight.current * SWEET_SPOT;
      scroller.scrollTo({ y: Math.max(0, target), animated: true });
    },
    [settings.typewriter],
  );

  const handleLayout = useCallback(
    (event: TextLayoutEvent) => {
      const lines = event.nativeEvent.lines;
      lineMetrics.current = lines.map((line) => ({
        text: line.text,
        y: line.y,
        height: line.height,
      }));

      const last = lines[lines.length - 1];
      const height = last ? last.y + last.height : 0;
      setTextHeight((previous) => (Math.abs(previous - height) > 1 ? height : previous));

      requestAnimationFrame(() => scrollToCaret(caretRef.current));
    },
    [scrollToCaret],
  );

  const handleSelectionChange = useCallback(
    (event: TextInputSelectionChangeEvent) => {
      const next = event.nativeEvent.selection;
      caretRef.current = next.end;
      selectionRef.current = next;
      setSelection(next);
      onSelectionChange(next);
      scrollToCaret(next.end);
    },
    [onSelectionChange, scrollToCaret],
  );

  /**
   * No-delete gate. Every native change is resolved by `resolveEdit`: shorter
   * text is refused, and typing over a selection inserts before it instead of
   * replacing it. This is the app's core rule, not an input preference.
   */
  const handleChangeText = useCallback(
    (next: string) => {
      const resolution = resolveEdit(contentRef.current, next, selectionRef.current);

      if (resolution.accepted) {
        onChangeText(resolution.text);

        // Only re-seat the caret when the text was rewritten (selection
        // preserved) — ordinary typing already has the right native caret.
        if (resolution.text !== next) {
          const caret = resolution.caret ?? resolution.text.length;
          setForcedSelection({ start: caret, end: caret });
          setTimeout(() => setForcedSelection(null), 32);
        }
        return;
      }

      // Refused: put the text and caret back on the native input. The value
      // prop did not change, so React would not otherwise rewrite the native
      // field — setNativeProps is what makes the deletion visibly impossible.
      const caret = resolution.caret;
      inputRef.current?.setNativeProps({
        text: contentRef.current,
        selection: { start: caret, end: caret },
      } as object);
      setForcedSelection({ start: caret, end: caret });
      setTimeout(() => setForcedSelection(null), 32);

      const now = Date.now();
      if (now - blockedAt.current > 1200) {
        blockedAt.current = now;
        onBlockedEdit?.();
      }
    },
    [onBlockedEdit, onChangeText],
  );

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="none"
      scrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      onLayout={(event) => {
        viewportHeight.current = event.nativeEvent.layout.height;
      }}
    >
      <View style={[styles.page, { minHeight: Math.max(textHeight, inputHeight, 260) }]}>
        <Text
          style={pageStyle}
          onTextLayout={handleLayout}
          onLayout={(event) => {
            // react-native-web has no onTextLayout; layout height still gives
            // the input the room it needs to cover the whole page.
            const height = event.nativeEvent.layout.height;
            setTextHeight((previous) => (Math.abs(previous - height) > 1 ? height : previous));
          }}
          textBreakStrategy="simple"
          allowFontScaling
          pointerEvents="none"
        >
          {spans.map((span, index) => (
            <Text
              key={`${index}-${span.text.slice(0, 4)}`}
              style={{
                color: span.color,
                opacity: span.dim ? 0.18 : 1,
                textDecorationLine: span.struck ? "line-through" : "none",
                textDecorationColor: theme.strikethrough,
              }}
            >
              {span.text}
            </Text>
          ))}
        </Text>

        <TextInput
          ref={inputRef}
          value={content}
          onChangeText={handleChangeText}
          selection={forcedSelection ?? undefined}
          onSelectionChange={handleSelectionChange}
          onContentSizeChange={(event) => {
            const height = event.nativeEvent.contentSize.height;
            setInputHeight((previous) => (Math.abs(previous - height) > 2 ? height : previous));
          }}
          multiline
          scrollEnabled={false}
          autoCapitalize="sentences"
          autoCorrect={false}
          textAlignVertical="top"
          textBreakStrategy="simple"
          selectionColor={theme.selection}
          cursorColor={theme.cursor}
          placeholder="Begin."
          placeholderTextColor={`${theme.text}4d`}
          accessibilityLabel="Writing area"
          testID="writer-input"
          style={[
            pageStyle,
            styles.input,
            webOutline,
            { height: Math.max(inputHeight, textHeight, 260) },
          ]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: PAGE_TOP,
    paddingBottom: EDITOR_BOTTOM_RESERVE,
    paddingHorizontal: 34,
  },
  page: {
    width: "100%",
    maxWidth: MEASURE.phone,
    alignSelf: "center",
    position: "relative",
  },
  input: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    padding: 0,
    margin: 0,
    color: "transparent",
  },
});
