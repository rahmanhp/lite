import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const DOC_CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "get-started/overview": () => import("./get-started/overview.mdx"),
};
