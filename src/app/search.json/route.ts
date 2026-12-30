import { getHeadings } from "@/lib/docs";
import { READY_DOCS } from "@/lib/docs-nav";

/** The `## ` headings of every docs page, by its URL, for the search. A static file it loads when it opens, so pages don't carry the list. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(Object.fromEntries(READY_DOCS.map((entry) => [entry.href, getHeadings(entry.key)])));
}
