import { FONT_OPTIONS, MODE_CONFIG, type RisoTheme, SPACE, THEMES } from "@clean-writer/core";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { useWriter } from "../state/WriterProvider";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

type SettingsSheetProps = {
  visible: boolean;
  onClose: () => void;
  theme: RisoTheme;
};

function Section({
  theme,
  label,
  children,
}: { theme: RisoTheme; label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: theme.text }]}>{label}</Text>
      {children}
    </View>
  );
}

function Stepper({
  theme,
  label,
  value,
  onDecrease,
  onIncrease,
  onReset,
}: {
  theme: RisoTheme;
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
  onReset: () => void;
}) {
  return (
    <View style={styles.stepperRow}>
      <Text style={[styles.rowLabel, { color: theme.text }]}>{label}</Text>
      <View style={[styles.stepper, { backgroundColor: `${theme.text}0a` }]}>
        <Pressable
          accessibilityLabel={`Decrease ${label}`}
          onPress={onDecrease}
          style={styles.stepHit}
        >
          <Text style={[styles.stepGlyph, { color: theme.text }]}>−</Text>
        </Pressable>
        <Pressable accessibilityLabel={`Reset ${label}`} onPress={onReset} style={styles.stepHit}>
          <Text style={[styles.stepValue, { color: theme.text }]}>{value}</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`Increase ${label}`}
          onPress={onIncrease}
          style={styles.stepHit}
        >
          <Text style={[styles.stepGlyph, { color: theme.text }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * The customizer, reduced to the decisions a phone user actually changes:
 * theme, page face, type size, leading, tracking, and the two writing aids.
 */
export function SettingsSheet({ visible, onClose, theme }: SettingsSheetProps) {
  const { settings, updateSettings, resetHighlights } = useWriter();

  const step = (key: "fontSizeOffset" | "lineHeight" | "letterSpacing", delta: number) => {
    if (key === "fontSizeOffset") {
      updateSettings({
        fontSizeOffset: Math.max(-8, Math.min(8, settings.fontSizeOffset + delta)),
      });
      return;
    }
    if (key === "lineHeight") {
      const next = Math.max(1.25, Math.min(2.2, Number((settings.lineHeight + delta).toFixed(2))));
      updateSettings({ lineHeight: next });
      return;
    }
    const next = Math.max(
      -0.02,
      Math.min(0.08, Number((settings.letterSpacing + delta).toFixed(2))),
    );
    updateSettings({ letterSpacing: next });
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Settings" theme={theme}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Section theme={theme} label="Theme">
          <View style={styles.themeCards}>
            {THEMES.map((candidate) => {
              const active = candidate.id === settings.themeId;
              return (
                <Pressable
                  key={candidate.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => updateSettings({ themeId: candidate.id })}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: candidate.background,
                      borderColor: active ? candidate.accent : `${theme.text}1a`,
                      borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <View style={styles.themePreview}>
                    <View
                      style={[styles.themeLine, { backgroundColor: candidate.highlight.noun }]}
                    />
                    <View
                      style={[
                        styles.themeLine,
                        { backgroundColor: candidate.highlight.verb, width: 38 },
                      ]}
                    />
                    <View
                      style={[
                        styles.themeLine,
                        { backgroundColor: candidate.highlight.adjective, width: 22 },
                      ]}
                    />
                  </View>
                  <View style={styles.themeFooter}>
                    <Text style={[styles.themeName, { color: candidate.text }]}>
                      {candidate.name}
                    </Text>
                    {active && (
                      <Icon name="check" size={14} color={candidate.accent} strokeWidth={2.4} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section theme={theme} label="Page face">
          <View style={styles.fonts}>
            {FONT_OPTIONS.map((font) => {
              const active = font.id === settings.fontId;
              return (
                <Pressable
                  key={font.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => updateSettings({ fontId: font.id })}
                  style={[
                    styles.fontChip,
                    {
                      borderColor: active ? theme.accent : `${theme.text}1f`,
                      backgroundColor: active ? `${theme.accent}10` : "transparent",
                    },
                  ]}
                >
                  <Text style={[styles.fontName, { color: active ? theme.accent : theme.text }]}>
                    {font.name}
                  </Text>
                  <Text style={[styles.fontCategory, { color: theme.text }]}>{font.category}</Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section theme={theme} label="Typography">
          <Stepper
            theme={theme}
            label={`Size ${settings.fontSizeOffset >= 0 ? "+" : ""}${settings.fontSizeOffset}`}
            value={`${18 + settings.fontSizeOffset}pt`}
            onDecrease={() => step("fontSizeOffset", -1)}
            onIncrease={() => step("fontSizeOffset", 1)}
            onReset={() => updateSettings({ fontSizeOffset: 0 })}
          />
          <Stepper
            theme={theme}
            label="Leading"
            value={settings.lineHeight.toFixed(2)}
            onDecrease={() => step("lineHeight", -0.05)}
            onIncrease={() => step("lineHeight", 0.05)}
            onReset={() => updateSettings({ lineHeight: 1.6 })}
          />
          <Stepper
            theme={theme}
            label="Tracking"
            value={`${settings.letterSpacing.toFixed(2)}em`}
            onDecrease={() => step("letterSpacing", -0.01)}
            onIncrease={() => step("letterSpacing", 0.01)}
            onReset={() => updateSettings({ letterSpacing: 0 })}
          />
        </Section>

        <Section theme={theme} label="Writing aids">
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>No-delete editing</Text>
              <Text style={[styles.rowHint, { color: theme.text }]}>
                Backspace is off. Strike what you do not want, then clean it away.
              </Text>
            </View>
            <Text style={[styles.fixed, { color: theme.accent }]}>Always</Text>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Typewriter scrolling</Text>
              <Text style={[styles.rowHint, { color: theme.text }]}>
                Keep the line you are writing at the golden-ratio sweet spot.
              </Text>
            </View>
            <Switch
              value={settings.typewriter}
              onValueChange={(value) => updateSettings({ typewriter: value })}
              trackColor={{ false: `${theme.text}26`, true: `${theme.accent}80` }}
              thumbColor={settings.typewriter ? theme.accent : "#f4f0e8"}
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Word-class color</Text>
              <Text style={[styles.rowHint, { color: theme.text }]}>
                {Object.values(settings.highlight).filter(Boolean).length} of 12 inks enabled.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={resetHighlights}
              style={[styles.smallButton, { borderColor: `${theme.text}26` }]}
            >
              <Text style={[styles.smallButtonLabel, { color: theme.text }]}>Reset</Text>
            </Pressable>
          </View>
        </Section>

        <Section theme={theme} label="Modes">
          <Text style={[styles.about, { color: theme.text }]}>
            {Object.values(MODE_CONFIG)
              .map((mode) => `${mode.letter} ${mode.label}`)
              .join("   ·   ")}
          </Text>
          <Text style={[styles.about, { color: theme.text }]}>
            Clean Writer for Expo · 0.1.0 · the design system of clean-writer, fitted to a phone.
          </Text>
          <Text style={[styles.about, { color: theme.text }]}>
            {SPACE.sm}px base · golden-ratio spacing · 44pt touch targets.
          </Text>
        </Section>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 14,
    paddingBottom: 8,
  },
  sectionLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    opacity: 0.3,
    marginBottom: 8,
  },
  themeCards: {
    flexDirection: "row",
    gap: 10,
  },
  themeCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    minHeight: 92,
  },
  themePreview: {
    gap: 4,
    flex: 1,
    justifyContent: "center",
  },
  themeLine: {
    height: 4,
    width: 46,
    borderRadius: 2,
    opacity: 0.9,
  },
  themeFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  themeName: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  fonts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  fontChip: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
    minWidth: "30%",
    flexGrow: 1,
  },
  fontName: {
    fontFamily: UI_FONT,
    fontSize: 11,
  },
  fontCategory: {
    fontFamily: UI_FONT,
    fontSize: 7,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    opacity: 0.35,
    marginTop: 3,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    gap: 10,
  },
  rowLabel: {
    fontFamily: UI_FONT,
    fontSize: 11,
    letterSpacing: 0.2,
    opacity: 0.8,
  },
  rowHint: {
    fontFamily: UI_FONT,
    fontSize: 9,
    lineHeight: 14,
    opacity: 0.35,
    marginTop: 3,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 9,
    height: 34,
  },
  stepHit: {
    minWidth: 36,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  stepGlyph: {
    fontFamily: UI_FONT,
    fontSize: 14,
    opacity: 0.7,
  },
  stepValue: {
    fontFamily: UI_FONT,
    fontSize: 9,
    opacity: 0.6,
    minWidth: 24,
    textAlign: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
  },
  switchText: {
    flex: 1,
  },
  smallButton: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  fixed: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    opacity: 0.75,
  },
  smallButtonLabel: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    opacity: 0.65,
  },
  about: {
    fontFamily: UI_FONT,
    fontSize: 9,
    lineHeight: 15,
    letterSpacing: 0.3,
    opacity: 0.32,
    marginBottom: 6,
  },
});
