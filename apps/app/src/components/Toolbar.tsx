import type { FocusMode, RisoTheme } from "@clean-writer/core";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UI_FONT } from "../lib/fonts";
import { Icon, type IconName } from "./Icon";

type ToolbarProps = {
  theme: RisoTheme;
  preview: boolean;
  focusMode: FocusMode;
  plain: boolean;
  wordCount: number;
  hasStruck: boolean;
  dimmed: boolean;
  onTogglePreview: () => void;
  onStrike: () => void;
  onClean: () => void;
  onExport: () => void;
  onCycleFocus: () => void;
  onOpenReceipt: () => void;
  onOpenCommands: () => void;
};

const FOCUS_LABELS: Record<FocusMode, string> = {
  none: "Focus",
  word: "Word",
  sentence: "Sentence",
  paragraph: "Para",
};

function Action({
  label,
  icon,
  onPress,
  theme,
  active = false,
  disabled = false,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  theme: RisoTheme;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          opacity: disabled ? 0.24 : active ? 1 : 0.58,
          backgroundColor: pressed ? `${theme.text}0d` : "transparent",
        },
      ]}
    >
      <Icon name={icon} size={21} color={active ? theme.accent : theme.text} />
      <Text style={[styles.actionLabel, { color: active ? theme.accent : theme.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * The floating bottom strip. Kept to one row and hidden while the keyboard is
 * up, so the page gets every point of height above the keyboard.
 */
export function Toolbar({
  theme,
  preview,
  focusMode,
  plain,
  wordCount,
  hasStruck,
  dimmed,
  onTogglePreview,
  onStrike,
  onClean,
  onExport,
  onCycleFocus,
  onOpenReceipt,
  onOpenCommands,
}: ToolbarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: Math.max(insets.bottom, 8), opacity: dimmed ? 0.55 : 1 },
      ]}
    >
      <View
        style={[
          styles.strip,
          { backgroundColor: `${theme.background}f2`, borderColor: `${theme.text}12` },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${wordCount} words, open the receipt`}
          onPress={onOpenReceipt}
          style={({ pressed }) => [
            styles.receipt,
            { backgroundColor: pressed ? `${theme.text}12` : `${theme.text}0a` },
          ]}
        >
          <Text style={[styles.receiptCount, { color: theme.text }]}>{wordCount}</Text>
          <Text style={[styles.receiptLabel, { color: theme.text }]}>words</Text>
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.actions}
          keyboardShouldPersistTaps="always"
        >
          <Action
            label={preview ? "Edit" : "Preview"}
            icon={preview ? "eye-off" : "eye"}
            onPress={onTogglePreview}
            theme={theme}
          />
          <Action
            label={FOCUS_LABELS[focusMode]}
            icon="focus"
            onPress={onCycleFocus}
            theme={theme}
            active={focusMode !== "none"}
          />
          <Action
            label="Strike"
            icon="strike"
            onPress={onStrike}
            theme={theme}
            disabled={plain || preview}
          />
          <Action
            label="Clean"
            icon="sparkle"
            onPress={onClean}
            theme={theme}
            disabled={!hasStruck}
          />
          <Action label="Export" icon="download" onPress={onExport} theme={theme} />
          <Action label="More" icon="command" onPress={onOpenCommands} theme={theme} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 13,
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 5,
    gap: 6,
    shadowColor: "#211e1a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  receipt: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 11,
    minHeight: 44,
    justifyContent: "center",
  },
  receiptCount: {
    fontFamily: UI_FONT,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -1,
  },
  receiptLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    opacity: 0.45,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    paddingRight: 4,
  },
  action: {
    minWidth: 50,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  actionLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
});
