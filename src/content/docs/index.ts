import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const DOC_CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "get-started/overview": () => import("./get-started/overview.mdx"),
  "get-started/whats-new": () => import("./get-started/whats-new.mdx"),
  "get-started/design": () => import("./get-started/design.mdx"),
  "get-started/develop": () => import("./get-started/develop.mdx"),
  "language/principles": () => import("./language/principles.mdx"),
  "language/personality": () => import("./language/personality.mdx"),
  "language/visual-style": () => import("./language/visual-style.mdx"),
  "language/brand-assets": () => import("./language/brand-assets.mdx"),
};
