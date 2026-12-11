import { CalendarIcon, FolderIcon, HomeIcon, StarIcon, TrayIcon } from "lite-icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { blocks } from "@/content/blocks";
import { cn } from "@/lib/cn";

const t = blocks.listDetail;
const ICONS = [HomeIcon, FolderIcon, CalendarIcon, TrayIcon, StarIcon];

/**
 * A list and its detail that follow the space they get. Compact (below 768px): one column, the list or the detail
 * with a link back. Medium (768px): the sidebar folds into icons and the list sits beside the detail. Expanded
 * (1024px): the full sidebar, the list and the detail.
 */
export function ListDetail({ view = "list" }: { view?: "list" | "detail" }) {
  const [open] = t.projects;
  return (
    <div className="w-full @container">
      <div className="flex min-h-120 bg-bg">
        <Sidebar collapsed className="hidden h-auto @md:flex @lg:hidden" aria-label={t.nav}>
          <NavItems />
        </Sidebar>
        <Sidebar className="hidden h-auto @lg:flex" aria-label={t.nav}>
          <NavItems />
        </Sidebar>
        <section className={cn("flex-col gap-1 p-4 @md:flex @md:w-75 @md:border-r @md:border-line @lg:w-90", view === "list" ? "flex flex-1 @md:flex-none" : "hidden")}>
          <div className="flex items-center justify-between gap-3 pb-2">
            <h2 className="text-h4 font-semibold">{t.title}</h2>
            <Button size="sm">{t.new}</Button>
          </div>
          <ul className="flex flex-col gap-1">
            {t.projects.map((project, i) => (
              <li key={project.name}>
                <a
                  href="#"
                  aria-current={i === 0 ? "true" : undefined}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-muted @max-md:aria-[current]:bg-transparent aria-[current]:bg-muted"
                >
                  <span className="flex-1">
                    <span className="block text-small font-medium">{project.name}</span>
                    <span className="block text-caption text-fg-muted">{project.due}</span>
                  </span>
                  <Badge variant={project.tone}>{project.status}</Badge>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <article className={cn("flex-1 flex-col gap-4 p-6 @md:flex", view === "detail" ? "flex" : "hidden")}>
          <Link href="#" className="self-start text-small @md:hidden">
            ← {t.back}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-h3 font-semibold">{open.name}</h3>
            <Badge variant={open.tone}>{open.status}</Badge>
          </div>
          <p className="max-w-170 text-small text-fg-muted">{t.detail.text}</p>
          <dl className="max-w-170 divide-y divide-line border-t border-line">
            {t.detail.rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5 text-small">
                <dt className="text-fg-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex gap-2">
            <Button size="sm">{t.detail.open}</Button>
            <Button size="sm" variant="secondary">
              {t.detail.share}
            </Button>
          </div>
        </article>
      </div>
    </div>
  );
}

function NavItems() {
  return t.navItems.map((label, i) => {
    const Icon = ICONS[i];
    return (
      <SidebarItem key={label} href="#" active={i === 1}>
        <Icon aria-hidden="true" />
        <span className="group-data-[collapsed]/sidebar:sr-only">{label}</span>
      </SidebarItem>
    );
  });
}
