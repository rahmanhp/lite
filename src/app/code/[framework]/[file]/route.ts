import { FRAMEWORK_IDS, FRAMEWORKS, type Framework } from "@/lib/frameworks";
import { highlightToHtml } from "@/lib/highlight";
import { getRegistry } from "@/lib/registry";

/**
 * The code of a block for the frameworks after React, as static JSON: `/code/vue/sign-in.json`. The docs load it when
 * someone picks that framework, so a page with many blocks doesn't carry every version.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const PREFIX = "block-";
const nameOf = (path: string) => path.split("/").at(-1);

export function generateStaticParams() {
  return FRAMEWORK_IDS.filter((framework) => framework !== "react").flatMap((framework) =>
    getRegistry(framework)
      .filter((item) => item.type === "block")
      .map((item) => ({ framework, file: `${item.name.slice(PREFIX.length)}.json` })),
  );
}

export async function GET(_: Request, { params }: { params: Promise<{ framework: string; file: string }> }) {
  const { file, ...rest } = await params;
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
  const parts = [
    { code: `// ${nameOf(source.path)}\n${source.content.trimEnd()}\n\n`, language: "tsx" as const },
    { code: `<!-- ${nameOf(main.path)} -->\n${main.content.trimEnd()}`, language: FRAMEWORKS[framework].language },
  ];
  const html = await Promise.all(parts.map((part) => highlightToHtml(part.code, part.language)));
  return Response.json({ code: parts.map((part) => part.code).join(""), html: html.join("") });
}
