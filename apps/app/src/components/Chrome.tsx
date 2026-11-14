import { type RisoTheme, THEMES, pageFontSize } from "@clean-writer/core";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Icon } from "./Icon";

type ChromeProps = {
  theme: RisoTheme;
  onOpenSettings: () => void;
  onOpenSyntax: () => void;
  onOpenCommands: () => void;
};

/** A quiet 44-point control; the icon is the only visible mass. */
function Control({
  label,
  onPress,
  theme,
  children,
  active = false,
}: {
  label: string;
  onPress: () => void;
  theme: RisoTheme;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.control,
        { backgroundColor: pressed ? `${theme.text}0d` : "transparent" },
      ]}
    >
      <View style={active ? { opacity: 1 } : { opacity: 0.62 }}>{children}</View>
    </Pressable>
  );
}

/**
 * Top chrome: theme swatches on the left, type + tool cluster on the right.
 * The web bar floats over the page; on a phone the bar gets its own row so
 * no word is ever trapped under an icon — the one deliberate crop concession.
 */
export function Chrome({ theme, onOpenSettings, onOpenSyntax, onOpenCommands }: ChromeProps) {
  const { settings, updateSettings, togglePlain } = useWriter();
  const size = pageFontSize(settings.fontSizeOffset);

  const stepFont = (delta: number) => {
    updateSettings({
      fontSizeOffset: Math.max(-8, Math.min(8, settings.fontSizeOffset + delta)),
    });
  };

  return (
    <View style={styles.bar}>
      <View style={styles.themes} accessibilityRole="tablist">
        {THEMES.map((candidate) => {
          const active = candidate.id === settings.themeId;
          return (
            <Pressable
              key={candidate.id}
              accessibilityRole="button"
              accessibilityLabel={`${candidate.name} theme`}
              accessibilityState={{ selected: active }}
              hitSlop={6}
              onPress={() => updateSettings({ themeId: candidate.id })}
              style={styles.swatchHit}
            >
              <View
                style={[
                  styles.swatch,
                  {
                    backgroundColor: candidate.background,
                    borderColor: active ? candidate.accent : `${theme.text}26`,
                    borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={[styles.swatchInk, { backgroundColor: candidate.accent }]} />
                <View style={[styles.swatchRule, { backgroundColor: candidate.highlight.noun }]} />
                <View style={[styles.swatchRule, { backgroundColor: candidate.highlight.verb }]} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.tools}>
        <View style={[styles.stepper, { backgroundColor: `${theme.text}0a` }]}>
          <Pressable
            accessibilityLabel="Decrease font size"
            hitSlop={6}
            onPress={() => stepFont(-1)}
            style={styles.stepHit}
          >
            <Text
              style={[styles.stepGlyph, { color: theme.text, opacity: size <= 10 ? 0.25 : 0.6 }]}
            >
              A−
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Reset font size"
            hitSlop={6}
            onPress={() => updateSettings({ fontSizeOffset: 0 })}
            style={styles.stepHit}
          >
            <Text style={[styles.stepValue, { color: theme.text }]}>
              {settings.fontSizeOffset === 0
                ? "0"
                : settings.fontSizeOffset > 0
                  ? `+${settings.fontSizeOffset}`
                  : `${settings.fontSizeOffset}`}
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Increase font size"
            hitSlop={6}
            onPress={() => stepFont(1)}
            style={styles.stepHit}
          >
            <Text
              style={[styles.stepGlyph, { color: theme.text, opacity: size >= 26 ? 0.25 : 0.6 }]}
            >
              A+
            </Text>
          </Pressable>
        </View>

        <Control label="Syntax panel" onPress={onOpenSyntax} theme={theme}>
          <Icon name="chart" size={20} color={theme.text} />
        </Control>
        <Control
          label="Plain text mode"
          onPress={togglePlain}
          theme={theme}
          active={settings.plain}
        >
          <Icon name="plain" size={20} color={settings.plain ? theme.accent : theme.text} />
        </Control>
        <Control label="Commands" onPress={onOpenCommands} theme={theme}>
          <Icon name="command" size={20} color={theme.text} />
        </Control>
        <Control label="Settings" onPress={onOpenSettings} theme={theme}>
          <Icon name="settings" size={20} color={theme.text} />
        </Control>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 13,
    paddingRight: 6,
    minHeight: 56,
  },
  themes: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  swatchHit: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 34,
    minHeight: 44,
  },
  swatch: {
    width: 26,
    height: 34,
    borderRadius: 4,
    padding: 4,
    gap: 2,
    justifyContent: "center",
  },
  swatchInk: {
    height: 5,
    width: 10,
    borderRadius: 1,
  },
  swatchRule: {
    height: 2,
    width: 14,
    borderRadius: 1,
  },
  tools: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    height: 34,
    marginRight: 2,
  },
  stepHit: {
    minWidth: 30,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  stepGlyph: {
    fontFamily: UI_FONT,
    fontSize: 12,
    fontWeight: "700",
  },
  stepValue: {
    fontFamily: UI_FONT,
    fontSize: 10,
    opacity: 0.5,
    minWidth: 16,
    textAlign: "center",
  },
  control: {
    width: 38,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
});
