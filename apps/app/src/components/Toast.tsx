import type { RisoTheme } from "@clean-writer/core";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";

type ToastProps = {
  message: string | null;
  theme: RisoTheme;
  onDismiss: () => void;
};

/** A quiet confirmation, sitting just above the toolbar. */
export function Toast({ message, theme, onDismiss }: ToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    if (!message) return;

    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 240, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 6, duration: 240, useNativeDriver: true }),
      ]).start(() => onDismiss());
    }, 2000);

    return () => clearTimeout(timer);
  }, [message, onDismiss, opacity, translateY]);

  if (!message) return null;

  return (
    <View pointerEvents="none" style={styles.layer}>
      <Animated.View
        style={[
          styles.toast,
          { backgroundColor: theme.text, opacity, transform: [{ translateY }] },
        ]}
      >
        <Text style={[styles.label, { color: theme.background }]}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 96,
    alignItems: "center",
  },
  toast: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    maxWidth: "86%",
  },
  label: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    textAlign: "center",
  },
});
