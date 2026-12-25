import { CubeStrokeIcon } from "@liteds/icons-react";

/** Example content: replace it with your own. */
const content = {
  brand: "Studio Biru",
  lead: "Calm tools for teams that make things.",
  nav: "Footer",
  groups: [
    { title: "Product", links: ["Projects", "Files", "Reports", "Pricing"] },
    { title: "Company", links: ["About", "Blog", "Careers"] },
    { title: "Help", links: ["Help center", "Status", "Contact"] },
  ],
  copyright: "© 2026 Studio Biru",
  legal: ["Privacy", "Terms", "Cookies"],
} as const;
const link = "text-small text-fg-muted transition-colors hover:text-fg";

/** The end of every page: brand, grouped links and the legal line. Groups fold into two columns on phones. */
export function SiteFooter() {
  return (
    <div className="w-full @container">
      <footer className="flex flex-col gap-10 rounded-lg border border-line bg-bg p-6 @sm:p-8">
        <div className="flex flex-col gap-8 @sm:flex-row @sm:justify-between">
          <div className="max-w-60">
            <a href="#" className="flex items-center gap-2 text-body font-semibold">
              <CubeStrokeIcon aria-hidden="true" className="size-6 text-link" />
              {content.brand}
            </a>
            <p className="mt-3 text-small text-fg-muted">{content.lead}</p>
          </div>
          <nav aria-label={content.nav} className="grid grid-cols-2 gap-x-10 gap-y-8 @min-[30rem]:grid-cols-3">
            {content.groups.map((group) => (
              <div key={group.title}>
                <h3 className="text-small font-semibold">{group.title}</h3>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {group.links.map((label) => (
                    <li key={label}>
                      <a href="#" className={link}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-6">
          <p className="text-caption text-fg-muted">{content.copyright}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {content.legal.map((label) => (
              <li key={label}>
                <a href="#" className={link}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
