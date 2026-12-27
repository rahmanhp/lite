// Makes a new React Native app without Expo, adds every component and block to it with the Lite CLI, and shows the demos
// of the gallery in it: node packages/react-native/bare/create.mjs <folder>. Run from the root, after `npm ci`.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../../..");
const out = resolve(process.argv[2] ?? "bare");
const app = join(out, "LiteBare");
const registry = join(out, "registry");
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: ["ignore", "inherit", "inherit"] });
const { dependencies, devDependencies } = JSON.parse(readFileSync(join(ROOT, "packages/react-native/gallery/package.json"), "utf8"));

mkdirSync(join(registry, "react-native"), { recursive: true });
// The registry as the site serves it, from the files of this repo.
const writeRegistry = `const { getRegistry, getRegistryIndex } = require("./src/lib/registry.ts");
const write = (name, data) => require("node:fs").writeFileSync(${JSON.stringify(join(registry, "react-native"))} + "/" + name + ".json", JSON.stringify(data));
for (const item of getRegistry("react-native")) write(item.name, item);
write("index", getRegistryIndex("react-native"));`;
run("npx", ["tsx", "-e", writeRegistry], ROOT);
run("node", ["-e", 'require("./scripts/build-packages.js").reactNative()'], ROOT);
run("npm", ["pack", "--pack-destination", out], join(ROOT, "packages/tokens-react-native"));
const tokens = join(out, readdirSync(out).find((file) => file.startsWith("liteds-tokens-react-native")));

run("npx", ["-y", "@react-native-community/cli@20.2.0", "init", "LiteBare", "--version", dependencies["react-native"], "--skip-git-init", "--install-pods", "false", "--pm", "npm"], out);
// The versions of the gallery, which are tested; the tokens come from here because npm doesn't have this version yet.
const native = ["react-native-gesture-handler", "react-native-reanimated", "react-native-safe-area-context", "react-native-svg", "react-native-webview", "react-native-worklets"];
run("npm", ["install", "--no-audit", "--no-fund", tokens, "@react-native-clipboard/clipboard@1.17.2", `@liteds/icons-react-native@${dependencies["@liteds/icons-react-native"]}`, ...native.map((name) => `${name}@${dependencies[name]}`)], app);
run("npm", ["install", "--no-audit", "--no-fund", "-D", "babel-plugin-module-resolver@5.0.3", `typescript@${devDependencies.typescript}`], app);

const cli = (...args) => run("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--registry", registry, "--no-install"], app);
cli("init");
const EXPO_ONLY = ["audio-player", "video-player", "block-audio-page", "block-video-page"];
const names = JSON.parse(readFileSync(join(registry, "react-native/index.json"), "utf8")).items.map((item) => item.name);
cli("add", ...names.filter((name) => !EXPO_ONLY.includes(name)));

const demos = join(app, "demos");
cpSync(join(ROOT, "packages/react-native/gallery/demos"), demos, { recursive: true });
for (const file of readdirSync(demos)) {
  const text = readFileSync(join(demos, file), "utf8")
    .replace(/^import .*(?:audio|video)-(?:player|page)";\n/gm, "")
    .replace(/^ {2}"audio-player": \(\) => \([\s\S]*?^ {2}\),\n/m, "")
    .replace(/^ {2}"(?:video-player|block-audio-page|block-video-page)": .*\n/gm, "");
  writeFileSync(join(demos, file), text);
}
// The example pictures are on the site only after a release: until then this app takes them from the repo, as the gallery does.
for (const folder of ["demos", "components/blocks"])
  for (const file of readdirSync(join(app, folder))) {
    const path = join(app, folder, file);
    writeFileSync(path, readFileSync(path, "utf8").replaceAll("https://litedesignsystem.vercel.app/demo", "https://raw.githubusercontent.com/rahmanhp/lite/dev/public/demo"));
  }
cpSync(join(import.meta.dirname, "App.tsx"), join(app, "App.tsx"));
rmSync(join(app, "__tests__"), { recursive: true, force: true });
