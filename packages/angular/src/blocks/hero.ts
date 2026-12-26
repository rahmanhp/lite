import { Component } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  badge: "New: Lite Windows UI Kit",
  title: "Ship calm, clear products faster",
  lead: "Tokens, components and blocks that match in Figma and code.",
  primary: "Start free",
  secondary: "See components",
  note: "Free for personal and commercial work",
} as const;

@Component({
  selector: "app-hero",
  imports: [Badge, Button],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col items-center gap-5 px-6 py-12 text-center">
      <span liteBadge variant="secondary" size="md">{{ content.badge }}</span>
      <h2 class="max-w-160 text-h1 font-semibold text-balance">{{ content.title }}</h2>
      <p class="max-w-130 text-body text-fg-muted">{{ content.lead }}</p>
      <div class="flex flex-wrap justify-center gap-3">
        <button liteButton size="lg">{{ content.primary }}</button>
        <button liteButton size="lg" variant="secondary">{{ content.secondary }}</button>
      </div>
      <p class="text-caption text-fg-muted">{{ content.note }}</p>
    </section>
  `,
})
export class Hero {
  protected readonly content = content;
}
