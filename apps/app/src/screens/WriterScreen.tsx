import { paperTheme, summarize } from "@clean-writer/core";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});

const mono = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

// react-native-web supports outlineStyle; React Native's TextStyle does not type it.
const webOutlineReset =
  Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as TextStyle) : undefined;

export function WriterScreen() {
  const [draft, setDraft] = useState("");
  const stats = useMemo(() => summarize(draft), [draft]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboard}
      >
        <View style={styles.page}>
          <TextInput
            accessibilityLabel="Writing area"
            autoFocus
            multiline
            onChangeText={setDraft}
            placeholder="Begin."
            placeholderTextColor={paperTheme.muted}
            selectionColor={paperTheme.accent}
            style={[styles.editor, webOutlineReset]}
            testID="writer-input"
            textAlignVertical="top"
            value={draft}
          />
        </View>
        <View style={styles.footer}>
          <Text style={styles.stat}>{stats.words} words</Text>
          <Text style={styles.stat}>{stats.characters} chars</Text>
          <Text style={styles.stat}>{stats.lines} lines</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: paperTheme.background,
  },
  keyboard: {
    flex: 1,
  },
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  editor: {
    flex: 1,
    padding: 0,
    color: paperTheme.ink,
    fontFamily: serif,
    fontSize: 19,
    lineHeight: 31,
  },
  footer: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: paperTheme.rule,
  },
  stat: {
    color: paperTheme.muted,
    fontFamily: mono,
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
});
