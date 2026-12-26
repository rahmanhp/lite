import { FRAMEWORK_IDS, FRAMEWORKS, type Framework } from "@/lib/frameworks";
import { highlightToHtml } from "@/lib/highlight";
import { getRegistry } from "@/lib/registry";

/**
 * The code of a block for the frameworks after React, as static JSON: `/code/vue/sign-in.json`. The docs load it when
 * someone picks that framework, so a page with many blocks doesn't carry every version.
 */
export const dynamicParams = false;

const PREFIX = "block-";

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
  // The first file is the block itself; its helper parts come after it.
  const code = item.files[0].content.replace(/\n$/, "");
  return Response.json({ code, html: await highlightToHtml(code, FRAMEWORKS[framework].language) });
}
