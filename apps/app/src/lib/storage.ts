import AsyncStorage from "@react-native-async-storage/async-storage";

/** One versioned key. A migration is a new version, never a silent reshape. */
export const STORAGE_KEY = "clean-writer-expo/state/v1";

export async function readCache<T>(): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn("Could not read the saved draft", error);
    return null;
  }
}

export async function writeCache<T>(value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save the draft", error);
  }
}
