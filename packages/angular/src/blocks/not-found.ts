import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  code: "404",
  title: "This page does not exist",
  text: "The link may be old or mistyped.",
  home: "Go home",
  support: "Contact support",
} as const;

@Component({
  selector: "app-not-found",
  imports: [Button, Link],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col items-center gap-3 py-10 text-center">
      <p class="text-display-mobile font-semibold text-fg-muted">{{ content.code }}</p>
      <h2 class="text-h3 font-semibold">{{ content.title }}</h2>
      <p class="text-body text-fg-muted">{{ content.text }}</p>
      <div class="mt-2 flex flex-wrap items-center justify-center gap-4">
        <a liteButton href="#">{{ content.home }}</a>
        <a liteLink href="#" class="text-small">{{ content.support }}</a>
      </div>
    </div>
  `,
})
export class NotFound {
  protected readonly content = content;
}
