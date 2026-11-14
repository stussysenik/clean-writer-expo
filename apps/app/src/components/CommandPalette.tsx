import type { RisoTheme } from "@clean-writer/core";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { UI_FONT } from "../lib/fonts";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

export type CommandItem = {
  id: string;
  label: string;
  category: string;
  keywords?: string[];
  hint?: string;
  action: () => void;
};

type CommandPaletteProps = {
  visible: boolean;
  onClose: () => void;
  commands: CommandItem[];
  theme: RisoTheme;
};

/**
 * The keyboard hub of the web app, reached by thumb. Same categories, same
 * wording; searchable because a phone has no ⌘K.
 */
export function CommandPalette({ visible, onClose, commands, theme }: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands;
    return commands.filter((command) => {
      const haystack = [command.label, command.category, ...(command.keywords ?? [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const command of filtered) {
      const list = map.get(command.category) ?? [];
      list.push(command);
      map.set(command.category, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <Sheet visible={visible} onClose={onClose} title="Commands" theme={theme} compact>
      <View
        style={[
          styles.search,
          { borderColor: `${theme.text}1f`, backgroundColor: `${theme.text}06` },
        ]}
      >
        <Icon name="search" size={16} color={theme.text} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          autoFocus
          autoCorrect={false}
          accessibilityLabel="Search commands"
          placeholder="Search commands"
          placeholderTextColor={`${theme.text}59`}
          style={[styles.searchInput, { color: theme.text }]}
        />
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {grouped.length === 0 && (
          <Text style={[styles.empty, { color: theme.text }]}>No command matches that.</Text>
        )}

        {grouped.map(([category, items]) => (
          <View key={category} style={styles.group}>
            <Text style={[styles.groupLabel, { color: theme.text }]}>{category}</Text>
            {items.map((command) => (
              <Pressable
                key={command.id}
                accessibilityRole="button"
                onPress={() => {
                  command.action();
                  setQuery("");
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  { backgroundColor: pressed ? `${theme.text}0d` : "transparent" },
                ]}
              >
                <Text style={[styles.rowLabel, { color: theme.text }]}>{command.label}</Text>
                {command.hint ? (
                  <Text style={[styles.hint, { color: theme.text }]}>{command.hint}</Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 11,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: UI_FONT,
    fontSize: 13,
    padding: 0,
  },
  list: {
    maxHeight: 430,
  },
  listContent: {
    paddingBottom: 10,
  },
  group: {
    paddingTop: 8,
  },
  groupLabel: {
    fontFamily: UI_FONT,
    fontSize: 8,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    opacity: 0.3,
    paddingHorizontal: 10,
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    minHeight: 44,
    borderRadius: 8,
  },
  rowLabel: {
    fontFamily: UI_FONT,
    fontSize: 12,
    letterSpacing: 0.2,
    opacity: 0.82,
  },
  hint: {
    fontFamily: UI_FONT,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    opacity: 0.3,
  },
  empty: {
    fontFamily: UI_FONT,
    fontSize: 10,
    letterSpacing: 1,
    opacity: 0.35,
    padding: 12,
  },
});
