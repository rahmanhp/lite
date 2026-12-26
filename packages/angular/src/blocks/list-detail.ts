import { Component, input } from "@angular/core";
import { calendarStrokeIcon, folderStrokeIcon, homeStrokeIcon, starStrokeIcon, trayStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  nav: "Main",
  navItems: ["Home", "Projects", "Calendar", "Inbox", "Starred"],
  title: "Projects",
  new: "New",
  back: "Projects",
  projects: [
    { name: "Website redesign", due: "Due 12 Jan", status: "In progress", tone: "secondary" },
    { name: "Mobile app", due: "Due 3 Feb", status: "Planned", tone: "outline" },
    { name: "Brand refresh", due: "Due 20 Feb", status: "Planned", tone: "outline" },
    { name: "Q3 report", due: "Done 2 Dec", status: "Done", tone: "success" },
  ],
  detail: {
    text: "A new site for the spring launch, built on Lite blocks.",
    rows: [
      ["Owner", "Ana Putri"],
      ["Due", "12 Jan"],
      ["Tasks", "8 of 12"],
    ],
    open: "Open project",
    share: "Share",
  },
} as const;

const ICONS = [homeStrokeIcon, folderStrokeIcon, calendarStrokeIcon, trayStrokeIcon, starStrokeIcon];

@Component({
  selector: "app-list-detail-nav",
  imports: [Icon, SidebarItem],
  host: { class: "contents" },
  template: `
    @for (label of content.navItems; track label; let i = $index) {
      <a liteSidebarItem href="#" [active]="i === 1">
        <svg [liteIcon]="ICONS[i]"></svg>
        <span class="group-data-[collapsed]/sidebar:sr-only">{{ label }}</span>
      </a>
    }
  `,
})
export class ListDetailNav {
  protected readonly content = content;
  protected readonly ICONS = ICONS;
}

const [open] = content.projects;

/**
 * A list and its detail that follow the space they get. Compact (below 768px): one column, the list or the detail
 * with a link back. Medium (768px): the sidebar folds into icons and the list sits beside the detail. Expanded
 * (1024px): the full sidebar, the list and the detail.
 */
@Component({
  selector: "app-list-detail",
  imports: [Badge, Button, Link, ListDetailNav, Sidebar],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div class="flex min-h-120 bg-bg">
        <nav liteSidebar collapsed class="hidden h-auto @md:flex @lg:hidden" [aria-label]="content.nav">
          <app-list-detail-nav></app-list-detail-nav>
        </nav>
        <nav liteSidebar class="hidden h-auto @lg:flex" [aria-label]="content.nav">
          <app-list-detail-nav></app-list-detail-nav>
        </nav>
        <section
          [class]="
            cn(
              'flex-col gap-1 p-4 @md:flex @md:w-75 @md:border-r @md:border-line @lg:w-90',
              view() === 'list' ? 'flex flex-1 @md:flex-none' : 'hidden'
            )
          "
        >
          <div class="flex items-center justify-between gap-3 pb-2">
            <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
            <button liteButton size="sm">{{ content.new }}</button>
          </div>
          <ul class="flex flex-col gap-1">
            @for (project of content.projects; track project.name; let i = $index) {
              <li>
                <a
                  href="#"
                  [attr.aria-current]="i === 0 ? 'true' : undefined"
                  class="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-muted @max-md:aria-[current]:bg-transparent aria-[current]:bg-muted"
                >
                  <span class="flex-1">
                    <span class="block text-small font-medium">{{ project.name }}</span>
                    <span class="block text-caption text-fg-muted">{{ project.due }}</span>
                  </span>
                  <span liteBadge [variant]="project.tone">{{ project.status }}</span>
                </a>
              </li>
            }
          </ul>
        </section>
        <article [class]="cn('flex-1 flex-col gap-4 p-6 @md:flex', view() === 'detail' ? 'flex' : 'hidden')">
          <a liteLink href="#" class="self-start text-small @md:hidden">← {{ content.back }}</a>
          <div class="flex flex-wrap items-center gap-3">
            <h3 class="text-h3 font-semibold">{{ open.name }}</h3>
            <span liteBadge [variant]="open.tone">{{ open.status }}</span>
          </div>
          <p class="max-w-170 text-small text-fg-muted">{{ content.detail.text }}</p>
          <dl class="max-w-170 divide-y divide-line border-t border-line">
            @for (item of content.detail.rows; track item[0]) {
              @let label = item[0]; @let value = item[1];
              <div class="flex justify-between gap-4 py-2.5 text-small">
                <dt class="text-fg-muted">{{ label }}</dt>
                <dd>{{ value }}</dd>
              </div>
            }
          </dl>
          <div class="flex gap-2">
            <button liteButton size="sm">{{ content.detail.open }}</button>
            <button liteButton size="sm" variant="secondary">{{ content.detail.share }}</button>
          </div>
        </article>
      </div>
    </div>
  `,
})
export class ListDetail {
  readonly view = input<"list" | "detail">("list");
  protected readonly content = content;
  protected readonly cn = cn;
  protected readonly open = open;
}
