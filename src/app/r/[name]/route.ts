import { getRegistry, getRegistryIndex } from "@/lib/registry";

/** The Lite registry as static JSON (`/r/index.json`, `/r/<name>.json`); a 404 on production until 0.0.0. */
export const dynamicParams = false;

export function generateStaticParams() {
  if (process.env.VERCEL_ENV === "production") return [];
  return ["index", ...getRegistry().map((i) => i.name)].map((n) => ({ name: `${n}.json` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.replace(/\.json$/, "");
  const body = name === "index" ? getRegistryIndex() : getRegistry().find((i) => i.name === name);
  if (!body) return new Response("Not found", { status: 404 });
  return Response.json(body);
}
