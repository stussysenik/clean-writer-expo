import type { RisoTheme } from "@clean-writer/core";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { Sheet } from "./Sheet";

type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  theme: RisoTheme;
  onConfirm: () => void;
  onClose: () => void;
  destructive?: boolean;
};

/** One confirmation, in the app's voice — no native alert chrome. */
export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  theme,
  onConfirm,
  onClose,
  destructive = false,
}: ConfirmSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title} theme={theme} compact>
      <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          style={({ pressed }) => [
            styles.button,
            {
              borderColor: `${theme.text}26`,
              backgroundColor: pressed ? `${theme.text}0a` : "transparent",
            },
          ]}
        >
          <Text style={[styles.buttonLabel, { color: theme.text }]}>Keep writing</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onConfirm();
            onClose();
          }}
          style={({ pressed }) => [
            styles.button,
            {
              borderColor: destructive ? theme.strikethrough : theme.accent,
              backgroundColor: pressed
                ? `${destructive ? theme.strikethrough : theme.accent}18`
                : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.buttonLabel,
              { color: destructive ? theme.strikethrough : theme.accent, opacity: 0.95 },
            ]}
          >
            {confirmLabel}
          </Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  message: {
    fontFamily: UI_FONT,
    fontSize: 11,
    lineHeight: 19,
    opacity: 0.6,
    paddingBottom: 18,
    paddingTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 6,
  },
  button: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
});
