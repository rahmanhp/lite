import { readFile } from "node:fs/promises";
import path from "node:path";
import { exampleOf } from "@/components/docs/code";
import { blockRules } from "@/content/block-pages";
import { promptFor, promptRules } from "@/content/previews";
import type { DocEntry } from "./docs-nav";
import { FRAMEWORKS, type Framework, WEB_FRAMEWORKS } from "./frameworks";
import { absoluteUrl } from "./site";

export type PageActionsData = {
  prompt: string;
  /** The code of the page. A web component has it for every framework; a block loads the others when someone copies one. */
  code: Partial<Record<Framework, string>>;
  /** Where the code of a block is that is not in the page. */
  remote?: Partial<Record<Framework, string>>;
  web: boolean;
};

const read = async (file: string) => (await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), "utf8")).trimEnd();

/**
 * The rules at the end of a prompt: the first lines of "Do and don't" on the page, or what a chart says under Content and
 * a native control under Usage.
 */
function rulesIn(source: string) {
  const captions = [...source.matchAll(/<(Do|Dont) caption="([^"]+)"/g)].map(([, kind, text]) => (kind === "Do" ? text : `Don't ${text[0].toLowerCase()}${text.slice(1)}`));
  const list = /^## (?:Usage|Content)\n\n((?:- .+\n)+)/m.exec(source)?.[1].trim().split("\n") ?? [];
  const plain = list.map((line) => line.slice(2).replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
  return (captions.length > 0 ? captions : plain).slice(0, 3).join("\n") || undefined;
}

/** Server only, at build time: what the buttons under the title copy. */
export async function getPageActions(entry: DocEntry): Promise<PageActionsData> {
  const { slug, label, kind } = entry;
  const platform = entry.platform!;
  const web = platform === "web";
  const code: PageActionsData["code"] = {};
  const links = { setup: absoluteUrl(`/setup/${platform}`), docs: absoluteUrl(entry.href) };
  if (kind === "block") {
    if (web) code.react = await read(`src/components/blocks/${slug}.tsx`);
    const remote = Object.fromEntries((web ? WEB_FRAMEWORKS.filter((id) => id !== "react") : ["react" as const]).map((id) => [id, `/code/${web ? id : platform}/${slug}.json`]));
    // Swift, Kotlin and C# name a block alike.
    const block = `Lite${slug.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase())}Block`;
    return { prompt: promptFor({ name: label, slug, platform, block, rules: blockRules[entry.category!], ...links, code: "" }), code, remote, web };
  }
  // React Native has the components of the web, and the same rules.
  const page = await read(`src/content/docs/${platform === "react-native" ? `components/web/${slug}` : entry.key}.mdx`);
  if (platform === "react-native") code.react = await read(`packages/react-native/examples/${slug}.tsx`);
  else {
    // The example in the preview is the first one of the file.
    code.react = /```\w+\n([\s\S]*?)\n```/.exec(page)![1];
    if (web) {
      for (const id of WEB_FRAMEWORKS) {
        const file = exampleOf(id, entry.key);
        if (file && FRAMEWORKS[id].examples) code[id] = (await readFile(file, "utf8")).trimEnd();
      }
    }
  }
  const prompt = promptFor({ name: label, slug, platform, rules: promptRules[slug]?.[platform] ?? rulesIn(page), ...links, code: code.react });
  return { prompt, code, web };
}
