/** What switching and redrawing share: the texts to work on, fonts, progress and stopping. */
import { post } from "../../shared/main";
import type { Frame, Listed, Scope } from "./types";

export const MAX_LISTED = 200;
/** Time between two updates of the window, in ms. Figma stays usable in between. */
const SLICE = 80;

export const job = { running: false, stop: false };
export class Stopped extends Error {}

const rest = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
export async function progress(title: string, done = 0, of = 0) {
  post("progress", { title, done, of });
  await rest();
}

/** Goes through the items with progress. Returns false when the person pressed Stop. */
export async function each<T>(items: readonly T[], title: string, work: (item: T) => unknown) {
  await progress(title, 0, items.length);
  let last = Date.now();
  for (let i = 0; i < items.length; i++) {
    if (job.stop) return false;
    await work(items[i]);
    if (Date.now() - last > SLICE) {
      await progress(title, i + 1, items.length);
      last = Date.now();
    }
  }
  return !job.stop;
}

/** A layer inside an instance: its id starts with the instance's. */
export const inInstance = (node: BaseNode) => node.id.startsWith("I");

export async function textNode(id: string) {
  const node = await figma.getNodeByIdAsync(id);
  return node && node.type === "TEXT" && !node.removed ? node : null;
}

export type Found = { node: TextNode; frame: number };
/**
 * Every text in the scope with the frame it is in, in the order of the Layers panel. Going frame by frame gives the frame
 * for free: nothing has to climb up from each text.
 */
export async function findTexts(scope: Scope, pageIds: readonly string[]) {
  const frames: Frame[] = [];
  const texts: Found[] = [];
  const seen = new Set<string>();
  const inside = (node: SceneNode, frame: number) => {
    const all = node.type === "TEXT" ? [node] : "findAllWithCriteria" in node ? node.findAllWithCriteria({ types: ["TEXT"] }) : [];
    for (const t of all)
      if (scope !== "selection") texts.push({ node: t, frame });
      else if (!seen.has(t.id)) {
        // A selected frame and a selected text in it: the text counts once.
        seen.add(t.id);
        texts.push({ node: t, frame });
      }
  };
  /** The frames of a page or section, the top one in the Layers panel first. */
  const visit = (children: readonly SceneNode[], page: PageNode) => {
    let loose = -1;
    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i];
      if (child.type === "SECTION") visit(child.children, page);
      else if (child.type === "TEXT") {
        if (loose < 0) loose = frames.push({ name: "", page: page.name, pageId: page.id }) - 1;
        inside(child, loose);
      } else if ("children" in child) inside(child, frames.push({ name: child.name, page: page.name, pageId: page.id }) - 1);
    }
  };

  if (scope === "selection") {
    const page = figma.currentPage;
    const known = new Map<string, number>();
    for (const node of figma.currentPage.selection) {
      if (node.type === "SECTION") {
        visit(node.children, page);
        continue;
      }
      let top: SceneNode = node;
      while (top.parent && top.parent.type !== "PAGE" && top.parent.type !== "SECTION") top = top.parent as SceneNode;
      const loose = top.type === "TEXT";
      const key = loose ? "" : top.id;
      if (!known.has(key)) known.set(key, frames.push({ name: loose ? "" : top.name, page: page.name, pageId: page.id }) - 1);
      inside(node, known.get(key)!);
    }
    return { frames, texts };
  }
  const pages = scope === "page" ? [figma.currentPage] : figma.root.children.filter((p) => pageIds.includes(p.id));
  for (const [i, page] of pages.entries()) {
    if (job.stop) break;
    await progress(pages.length > 1 ? `Opening page ${i + 1} of ${pages.length}…` : "Finding text…");
    await page.loadAsync();
    visit(page.children, page);
  }
  return { frames, texts };
}

const loaded = new Map<string, Promise<string | null>>();
const fontKey = (f: FontName) => `${f.family}\n${f.style}`;
/** Loads a font once. Returns its name when this computer doesn't have it. */
export function load(font: FontName) {
  const key = fontKey(font);
  let result = loaded.get(key);
  if (!result) {
    result = figma.loadFontAsync({ family: font.family, style: font.style }).then(
      () => null,
      () => `${font.family} ${font.style}`,
    );
    loaded.set(key, result);
  }
  return result;
}
/** Forgets the results, so a font that was installed meanwhile is tried again. */
export const forgetFonts = () => loaded.clear();

/** Saves a version to go back to. Undo works too, so a failure doesn't stop the work. */
export async function saveVersion() {
  await progress("Saving a version first…");
  try {
    await figma.saveVersionHistoryAsync("Before Lite Font Switcher", "Saved by the plugin before it changed any text");
    return true;
  } catch {
    return false;
  }
}

export const listed = (node: TextNode, why: string): Listed => ({ id: node.id, text: node.characters.slice(0, 60).trim() || node.name, why });
export const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 160);
