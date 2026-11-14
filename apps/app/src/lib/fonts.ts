import type { FontId } from "@clean-writer/core";
import {
  CourierPrime_400Regular,
  CourierPrime_400Regular_Italic,
  CourierPrime_700Bold,
} from "@expo-google-fonts/courier-prime";
import { SpaceMono_400Regular, SpaceMono_700Bold } from "@expo-google-fonts/space-mono";
import { useFonts } from "expo-font";
import { Platform } from "react-native";

/**
 * The editor defaults to Courier Prime and the chrome always speaks Space
 * Mono, matching the web app. System faces stand in for the webfonts Expo Go
 * cannot bundle, so the type picker stays honest about what it renders.
 */
export const UI_FONT = "SpaceMono";

const SYSTEM_SANS = Platform.select({
  ios: "Helvetica Neue",
  android: "sans-serif",
  default: "system-ui, sans-serif",
});

const SYSTEM_SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

const HANDWRITING = Platform.select({
  ios: "Marker Felt",
  android: "casual",
  default: "cursive",
});

export const EDITOR_FONT_FAMILY: Record<FontId, string> = {
  "courier-prime": "CourierPrime",
  "space-mono": "SpaceMono",
  "system-sans": SYSTEM_SANS ?? "sans-serif",
  "system-serif": SYSTEM_SERIF ?? "serif",
  handwriting: HANDWRITING ?? "cursive",
};

export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    SpaceMono: SpaceMono_400Regular,
    SpaceMonoBold: SpaceMono_700Bold,
    CourierPrime: CourierPrime_400Regular,
    CourierPrimeItalic: CourierPrime_400Regular_Italic,
    CourierPrimeBold: CourierPrime_700Bold,
  });

  // A missing font is not a reason to hold a draft hostage.
  return loaded || Boolean(error);
}
