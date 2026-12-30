import { readFile } from "node:fs/promises";
import path from "node:path";
import { exampleOf } from "@/components/docs/code";
import { blockPages, promptFor, promptRules } from "@/content/previews";
import type { DocEntry } from "./docs-nav";
import { FRAMEWORKS, type Framework, WEB_FRAMEWORKS } from "./frameworks";
import { absoluteUrl } from "./site";

export type PageActionsData = {
  prompt: string;
  /** The code of the page. A web component has it for every framework; a block loads the others when someone copies one. */
  code: Partial<Record<Framework, string>>;
  block?: string;
  web: boolean;
};

const read = async (file: string) => (await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), "utf8")).trimEnd();

/** Server only, at build time: what the buttons under the title copy, for a page with the new layout. */
export async function getPageActions(entry: DocEntry): Promise<PageActionsData> {
  const { slug, label, kind } = entry;
  const platform = entry.platform!;
  const code: PageActionsData["code"] = {};
  if (kind === "block") code.react = await read(`src/components/blocks/${slug}.tsx`);
  else if (platform === "react-native") code.react = await read(`packages/react-native/examples/${slug}.tsx`);
  else {
    // The example in the preview is the first one of the file.
    code.react = /```\w+\n([\s\S]*?)\n```/.exec(await read(`src/content/docs/${entry.key}.mdx`))![1];
    if (platform === "web") {
      for (const id of WEB_FRAMEWORKS) {
        const file = exampleOf(id, entry.key);
        if (file && FRAMEWORKS[id].examples) code[id] = (await readFile(file, "utf8")).trimEnd();
      }
    }
  }
  const block = kind === "block" ? blockPages[slug].prompt : undefined;
  const prompt = promptFor({
    name: label,
    slug,
    platform,
    block,
    rules: block?.rules ?? promptRules[slug][platform],
    setup: absoluteUrl(`/setup/${platform}`),
    docs: absoluteUrl(entry.href),
    code: code.react,
  });
  return { prompt, code, block: block && slug, web: platform === "web" };
}
