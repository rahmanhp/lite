/** Docs pages: an MDX file compiles to a component (see next.config.ts). */
declare module "*.mdx" {
  import type { MDXContent } from "mdx/types";
  const Content: MDXContent;
  export default Content;
}
