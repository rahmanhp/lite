import { Component } from "@angular/core";
import { cubeStrokeIcon } from "@liteds/icons-angular";
import { Icon } from "@/lib/icon";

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

@Component({
  selector: "app-site-footer",
  imports: [Icon],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <footer class="flex flex-col gap-10 rounded-lg border border-line bg-bg p-6 @sm:p-8">
        <div class="flex flex-col gap-8 @sm:flex-row @sm:justify-between">
          <div class="max-w-60">
            <a href="#" class="flex items-center gap-2 text-body font-semibold">
              <svg [liteIcon]="cubeStrokeIcon" class="size-6 text-link"></svg>&ngsp;{{ content.brand }}</a
            >
            <p class="mt-3 text-small text-fg-muted">{{ content.lead }}</p>
          </div>
          <nav [attr.aria-label]="content.nav" class="grid grid-cols-2 gap-x-10 gap-y-8 @min-[30rem]:grid-cols-3">
            @for (group of content.groups; track group.title) {
              <div>
                <h3 class="text-small font-semibold">{{ group.title }}</h3>
                <ul class="mt-3 flex flex-col gap-2.5">
                  @for (label of group.links; track label) {
                    <li>
                      <a href="#" [class]="link">{{ label }}</a>
                    </li>
                  }
                </ul>
              </div>
            }
          </nav>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-6">
          <p class="text-caption text-fg-muted">{{ content.copyright }}</p>
          <ul class="flex flex-wrap gap-x-6 gap-y-2">
            @for (label of content.legal; track label) {
              <li>
                <a href="#" [class]="link">{{ label }}</a>
              </li>
            }
          </ul>
        </div>
      </footer>
    </div>
  `,
})
export class SiteFooter {
  protected readonly cubeStrokeIcon = cubeStrokeIcon;
  protected readonly content = content;
  protected readonly link = link;
}
