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
  "practices/accessibility": () => import("./practices/accessibility.mdx"),
  "practices/writing": () => import("./practices/writing.mdx"),
  "practices/handoff": () => import("./practices/handoff.mdx"),
  "practices/patterns": () => import("./practices/patterns.mdx"),
  "practices/design-tokens": () => import("./practices/design-tokens.mdx"),
  "foundations/overview": () => import("./foundations/overview.mdx"),
  "foundations/color": () => import("./foundations/color.mdx"),
  "foundations/typography": () => import("./foundations/typography.mdx"),
  "foundations/layout": () => import("./foundations/layout.mdx"),
  "foundations/shapes": () => import("./foundations/shapes.mdx"),
  "foundations/elevation": () => import("./foundations/elevation.mdx"),
  "foundations/materials": () => import("./foundations/materials.mdx"),
  "foundations/motion": () => import("./foundations/motion.mdx"),
  "foundations/iconography": () => import("./foundations/iconography.mdx"),
  "components/overview": () => import("./components/overview.mdx"),
  "components/web": () => import("./components/web.mdx"),
  "components/web/button": () => import("./components/web/button.mdx"),
  "components/ios": () => import("./components/ios.mdx"),
  "components/macos": () => import("./components/macos.mdx"),
  "components/android": () => import("./components/android.mdx"),
  "components/windows": () => import("./components/windows.mdx"),
};
