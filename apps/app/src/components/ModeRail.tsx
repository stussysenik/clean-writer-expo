import { MODE_CONFIG, MODE_ORDER, type RisoTheme, type WorkstationMode } from "@clean-writer/core";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Icon } from "./Icon";

type ModeRailProps = {
  theme: RisoTheme;
  onOpenDocuments: () => void;
  top?: number;
};

/**
 * The bookmark rail. The web app's tabs slide out of the left edge; on a phone
 * the same geometry is kept, with the hit area expanded to 44 points so a
 * thumb can actually find a 20-point tab.
 */
export function ModeRail({ theme, onOpenDocuments, top = 148 }: ModeRailProps) {
  const { mode, selectMode, settings } = useWriter();

  if (settings.plain) return null;

  const colorFor = (candidate: WorkstationMode) =>
    MODE_CONFIG[candidate].defaultColor ?? theme.accent;

  return (
    <View
      style={[styles.rail, { top }]}
      accessibilityRole="toolbar"
      accessibilityLabel="Workstation modes"
    >
      <Pressable
        accessibilityLabel="Open documents and journal"
        hitSlop={{ top: 8, bottom: 8, right: 16, left: 8 }}
        onPress={onOpenDocuments}
        style={({ pressed }) => [
          styles.bookmark,
          { backgroundColor: theme.bookmark ?? theme.accent, opacity: pressed ? 0.9 : 0.88 },
        ]}
      >
        <Icon name="sidebar" size={12} color={theme.background} strokeWidth={2.4} />
      </Pressable>

      {MODE_ORDER.map((candidate) => {
        const active = candidate === mode;
        const signature = colorFor(candidate);
        return (
          <Pressable
            key={candidate}
            accessibilityRole="button"
            accessibilityLabel={`${MODE_CONFIG[candidate].label} mode`}
            accessibilityState={{ selected: active }}
            hitSlop={{ top: 4, bottom: 4, right: 18, left: 8 }}
            onPress={() => selectMode(candidate)}
            style={[
              styles.tab,
              {
                backgroundColor: active ? signature : `${theme.text}57`,
                opacity: active ? 1 : 0.5,
                transform: [{ translateX: active ? 4 : 0 }],
                shadowColor: theme.text,
              },
            ]}
          >
            <Text style={[styles.letter, { color: theme.background }]}>
              {MODE_CONFIG[candidate].letter}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: "absolute",
    left: 0,
    zIndex: 40,
    gap: 6,
  },
  bookmark: {
    width: 20,
    height: 58,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 2,
  },
  tab: {
    width: 20,
    height: 38,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 1,
  },
  letter: {
    fontFamily: UI_FONT,
    fontSize: 9,
    fontWeight: "700",
    lineHeight: 11,
  },
});
