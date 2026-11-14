import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAppFonts } from "../src/lib/fonts";
import { WriterProvider } from "../src/state/WriterProvider";

export default function RootLayout() {
  const fontsReady = useAppFonts();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <WriterProvider>
        {fontsReady ? (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#FDFDFD" },
            }}
          />
        ) : (
          <View style={{ flex: 1, backgroundColor: "#FDFDFD" }} />
        )}
      </WriterProvider>
    </SafeAreaProvider>
  );
}
