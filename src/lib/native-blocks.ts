import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CodeLanguage } from "./highlight";
import type { PlatformId } from "./platforms";

/**
 * Where the native packages keep the source of a block. Server only, at build time: `npm run nav` uses it to list the
 * blocks of each platform, and `/code/<platform>/<block>.json` to show their code.
 */
type NativeId = Exclude<PlatformId, "web" | "react-native">;
export const NATIVE_IDS: NativeId[] = ["ios", "macos", "android", "windows"];

const APPLE = "native/apple/Sources/LiteDSBlocks";
const ANDROID = "native/android/blocks/src/main/kotlin/liteds/blocks";
const WINDOWS = "native/windows/LiteDS.Blocks/Blocks";

const pascal = (slug: string) => slug.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

/** The files a block can be in, the first one is the main one. */
const FILES: Record<NativeId, (name: string) => string[]> = {
  ios: (name) => [`${APPLE}/iOS/${name}-iOS.swift`, `${APPLE}/iOS/${name}.swift`, `${APPLE}/Shared/${name}.swift`],
  macos: (name) => [`${APPLE}/macOS/${name}-macOS.swift`, `${APPLE}/macOS/${name}.swift`, `${APPLE}/Shared/${name}.swift`],
  android: (name) => [`${ANDROID}/Lite${name}Block.kt`],
  windows: (name) => [`${WINDOWS}/Lite${name}Block.xaml`, `${WINDOWS}/Lite${name}Block.xaml.cs`],
};

const LANGUAGES: Record<string, CodeLanguage> = { swift: "swift", kt: "kotlin", xaml: "xml", cs: "csharp" };

const root = (file: string) => join(/*turbopackIgnore: true*/ process.cwd(), file);

/** The source of a block: one file, or on Windows the XAML and the C# behind it. */
export function nativeBlockFiles(platform: NativeId, slug: string) {
  const found = FILES[platform](pascal(slug)).filter((file) => existsSync(root(file)));
  // Swift has one file for a block: its own on that system, or the shared one.
  return (platform === "windows" ? found : found.slice(0, 1)).map((file) => ({
    name: file.split("/").at(-1)!,
    language: LANGUAGES[file.split(".").at(-1)!],
    read: () => readFileSync(root(file), "utf8").trimEnd(),
  }));
}

/** The names of the files in a folder, without what comes after the first dot. */
export const namesIn = (folder: string) => readdirSync(root(folder)).map((file) => file.replace(/\..+$/, ""));

/** Every block file of a platform, as `SignIn`, to find one that no category lists. */
export function nativeBlockNames(platform: NativeId) {
  const names =
    platform === "android" || platform === "windows"
      ? namesIn(platform === "android" ? ANDROID : WINDOWS).filter((name) => /^Lite.+Block$/.test(name)).map((name) => name.slice(4, -5))
      : [...namesIn(`${APPLE}/Shared`), ...namesIn(`${APPLE}/${platform === "ios" ? "iOS" : "macOS"}`)].map((name) => name.replace(/-(iOS|macOS)$/, ""));
  return [...new Set(names)];
}
