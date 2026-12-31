"use client";

import { usePathname } from "next/navigation";
import { en as copy } from "@/content/en";
import { NAV_TREE } from "@/lib/nav-tree";
import { PlatformLink } from "./platform-link";

/** The sections in the header, on every page. Support and Legal are only in the sidebar and the footer. */
const SECTIONS = NAV_TREE.groups.filter(({ slug }) => slug !== "support" && slug !== "legal");

/** The section links of the header, above 1024px (below that they are in the drawer). The section of the page is marked. */
export function SiteNav() {
  const section = usePathname()?.split("/")[1];
  return (
    <nav aria-label={copy.site.mainNav} className="hidden wide:block">
      <ul className="flex items-center gap-5 whitespace-nowrap xl:gap-7">
        {SECTIONS.map(({ slug, label, href }) => (
          <li key={slug}>
            <PlatformLink
              href={href}
              aria-current={slug === section ? "true" : undefined}
              className="rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg aria-[current=true]:text-fg"
            >
              {label}
            </PlatformLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
