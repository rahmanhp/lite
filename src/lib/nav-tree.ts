import tree from "@/content/docs/nav-tree.json";
import type { NavGroup } from "./docs-nav";

/** The docs tree for client components (sidebar, search, menu). `docs-nav.ts` holds every description, so it stays on the server. */
export const NAV_TREE = tree as NavGroup[];
