import { FRAMEWORK_IDS, FRAMEWORKS, type Framework } from "@/lib/frameworks";
import { type CodeLanguage, highlightToHtml } from "@/lib/highlight";
import available from "@/content/docs/platform-items.json";
import { nativeBlockFiles, NATIVE_IDS } from "@/lib/native-blocks";
import { getRegistry } from "@/lib/registry";

/**
 * The code of a block for the frameworks after React and for the native platforms, as static JSON:
 * `/code/vue/sign-in.json`, `/code/ios/sign-in.json`. The docs load it when someone asks for it, so no page carries it.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const PREFIX = "block-";
const nameOf = (path: string) => path.split("/").at(-1);

export function generateStaticParams() {
  const native = NATIVE_IDS.flatMap((platform) => available.blocks[platform].map((slug) => ({ framework: platform as string, file: `${slug}.json` })));
  const web = FRAMEWORK_IDS.filter((framework) => framework !== "react").flatMap((framework) =>
    getRegistry(framework)
      .filter((item) => item.type === "block")
      .map((item) => ({ framework, file: `${item.name.slice(PREFIX.length)}.json` })),
  );
  return [...web, ...native];
}

/** Parts of one block, one under the other. */
async function join(parts: { code: string; language: CodeLanguage }[]) {
  const html = await Promise.all(parts.map((part) => highlightToHtml(part.code, part.language)));
  return Response.json({ code: parts.map((part) => part.code).join(""), html: html.join("") });
}

export async function GET(_: Request, { params }: { params: Promise<{ framework: string; file: string }> }) {
  const { file, ...rest } = await params;
  const platform = NATIVE_IDS.find((id) => id === rest.framework);
  if (platform) {
    const files = nativeBlockFiles(platform, file.replace(/\.json$/, ""));
    // On Windows a block is two files, so each gets its name.
    const comment = (name: string) => (files.length < 2 ? "" : name.endsWith(".xaml") ? `<!-- ${name} -->\n` : `// ${name}\n`);
    return join(files.map(({ name, language, read }, i) => ({ language, code: comment(name) + read() + (i < files.length - 1 ? "\n\n" : "") })));
  }
  const framework = rest.framework as Framework;
  const item = getRegistry(framework).find((one) => one.name === PREFIX + file.replace(/\.json$/, ""));
  if (!item) return new Response("Not found", { status: 404 });
  // The first file is the block itself; its helper parts come after it. A stateful Astro block is a pair: the `.tsx` with
  // everything a reader looks for, and the short `.astro` that draws it. Both are shown, each under its file name.
  const [main] = item.files;
  const source = framework === "astro" && item.files.find((one) => one.path === main.path.replace(/\.astro$/, ".tsx"));
  if (!source) {
    const code = main.content.replace(/\n$/, "");
    return Response.json({ code, html: await highlightToHtml(code, FRAMEWORKS[framework].language) });
  }
  return join([
    { code: `// ${nameOf(source.path)}\n${source.content.trimEnd()}\n\n`, language: "tsx" },
    { code: `<!-- ${nameOf(main.path)} -->\n${main.content.trimEnd()}`, language: FRAMEWORKS[framework].language },
  ]);
}
