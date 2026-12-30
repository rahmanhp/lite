// Writes one Maestro flow per scene: it opens the demo, films it and moves a finger. node flows.mjs <folder> <app id> [scenes]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [folder = "flows", appId = "com.litebare", only = ""] = process.argv.slice(2);
const wanted = only.split(/[ ,]+/).filter(Boolean);
const swipe = (from, direction, duration = 600) => `- swipe:\n    from:\n      ${from}\n    direction: ${direction}\n    duration: ${duration}`;
const drag = (start, end, duration = 1500) => `- swipe:\n    start: "${start}"\n    end: "${end}"\n    duration: ${duration}`;
const tap = (text) => `- tapOn: "${text}"`;
const see = (text) => `- assertVisible: "${text}"`;
const hidden = (text) => `- assertNotVisible: "${text}"`;
const wait = "- waitForAnimationToEnd:\n    timeout: 2500";
const SCENES = {
  button: [`- assertVisible:\n    id: "demo"`],
  "swipe-deck": [swipe('text: "Chicken soto"', "RIGHT", 400), wait, swipe('text: "Gado-gado"', "LEFT", 400), wait],
  // Short enough to stay under a full swipe, which runs the action.
  "swipe-row": [drag("75%,18%", "40%,18%", 1200), wait],
  "swipe-to-confirm": [drag("10%,18%", "92%,18%", 1200), wait],
  "hold-to-confirm": [`- longPressOn: "Hold to delete"`, wait],
  slider: [drag("41%,16%", "80%,16%", 1200), wait],
  sheet: [tap("Filter"), wait, see("Filter projects"), swipe('text: "Filter projects"', "DOWN", 400), wait],
  "sortable-list": [drag("8%,17%", "8%,26%", 1800), wait],
  kanban: [drag("30%,25%", "30%,38%", 2200), wait],
  "signature-pad": [drag("20%,20%", "75%,28%", 900), drag("30%,28%", "80%,20%", 900), wait],
  "image-compare": [drag("50%,24%", "80%,24%", 1200), wait],
  carousel: [drag("85%,25%", "15%,25%", 400), wait],
  "morphing-dialog": [tap("Hills at dawn.*"), wait],
  "rolling-number": [tap("Change the number"), wait, hidden("12,480")],
  // The words of a toast and "Copied" go away by themselves: look for them in the film.
  toast: [tap("Archive project"), drag("20%,24%", "90%,24%", 500), wait],
  "copy-field": [tap("Show"), see("Hide"), `- tapOn:\n    text: "Copy"\n    index: 0`, wait],
};
mkdirSync(folder, { recursive: true });
for (const [name, steps] of Object.entries(SCENES)) {
  if (wanted.length && !wanted.includes(name)) continue;
  const open = [`- launchApp:\n    clearState: true`, `- tapOn:\n    id: "name"`, "- eraseText: 20", `- inputText: "${name}"`, "- pressKey: Enter", `- startRecording: "${name}"`, "- takeScreenshot: \"" + name + "-1\""];
  const close = [`- takeScreenshot: "${name}-2"`, "- stopRecording"];
  writeFileSync(join(folder, `${name}.yaml`), [`appId: ${appId}`, "---", ...open, ...steps, ...close, ""].join("\n"));
}
