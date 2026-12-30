import { FRAMEWORK_IDS, type Framework } from "@/lib/frameworks";
import { getRegistry, getRegistryIndex } from "@/lib/registry";

/** The Lite registry as static JSON: `/r/index.json` and `/r/<name>.json` for React, `/r/<framework>/<name>.json` for the others. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return FRAMEWORK_IDS.flatMap((framework) =>
    ["index", ...getRegistry(framework).map((i) => i.name)].map((name) => ({
      path: [...(framework === "react" ? [] : [framework]), `${name}.json`],
    })),
  );
}

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const framework = (path.length > 1 ? path[0] : "react") as Framework;
  const name = path[path.length - 1].replace(/\.json$/, "");
  const body = name === "index" ? getRegistryIndex(framework) : getRegistry(framework).find((i) => i.name === name);
  if (!body) return new Response("Not found", { status: 404 });
  return Response.json(body);
}
