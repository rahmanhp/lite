type Copy = (text: string) => unknown;

let copy: Copy | null | undefined;

/** The clipboard package this app has: that of Expo, or the one for apps without Expo. */
function findCopy(): Copy | null {
  try {
    return (require("expo-clipboard") as { setStringAsync: Copy }).setStringAsync;
  } catch {}
  try {
    return (require("@react-native-clipboard/clipboard") as { default: { setString: Copy } }).default.setString;
  } catch {}
  if (__DEV__) console.warn("Install expo-clipboard, or @react-native-clipboard/clipboard without Expo, to let Lite components copy text.");
  return null;
}

/** Copies text with one of two optional packages. Returns false when the app has neither. */
export async function copyText(text: string) {
  if (copy === undefined) copy = findCopy();
  if (!copy) return false;
  await copy(text);
  return true;
}
