type Clipboard = { setStringAsync: (text: string) => Promise<boolean> };

let clipboard: Clipboard | null | undefined;

/** Copies text with `expo-clipboard`, an optional package. Returns false when the app doesn't have it. */
export async function copyText(text: string) {
  if (clipboard === undefined) {
    try {
      clipboard = require("expo-clipboard") as Clipboard;
    } catch {
      clipboard = null;
      if (__DEV__) console.warn("Install expo-clipboard to let Lite components copy text.");
    }
  }
  if (!clipboard) return false;
  await clipboard.setStringAsync(text);
  return true;
}
