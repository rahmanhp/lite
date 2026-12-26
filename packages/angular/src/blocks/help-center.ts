import { Component, computed, signal } from "@angular/core";
import {
  creditCardStrokeIcon,
  lifebuoyStrokeIcon,
  magnifyingStrokeIcon,
  plugStrokeIcon,
  rocketStrokeIcon,
  shieldCheckStrokeIcon,
  usersStrokeIcon,
} from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "How can we help?",
  search: "Search the help center",
  topics: [
    { title: "Getting started", text: "Set up your workspace and first project." },
    { title: "Your team", text: "Invite people and choose what they can do." },
    { title: "Billing", text: "Plans, invoices and payment methods." },
    { title: "Security", text: "Passkeys, sessions and two-step sign-in." },
    { title: "Connections", text: "Link the tools you already use." },
    { title: "Something is wrong", text: "Fix the most common problems." },
  ],
  popular: "Popular articles",
  articles: ["Invite people to your workspace", "Change your plan", "Sign in with a passkey", "Export your data", "Cancel a subscription"],
  results: (count: number, text: string) => (count ? `${count} for “${text}”` : `Nothing for “${text}”. Try another word, or ask us.`),
  contact: "Still stuck?",
  contactText: "A person answers within one working day.",
  ask: "Contact support",
} as const;

const ICONS = [rocketStrokeIcon, usersStrokeIcon, creditCardStrokeIcon, shieldCheckStrokeIcon, plugStrokeIcon, lifebuoyStrokeIcon];

/** Search first, then topics, popular articles and a way to reach a person. Results follow what people type. */
@Component({
  selector: "app-help-center",
  imports: [Button, Icon, Input, Link],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-200 flex-col gap-8 @container">
      <div class="flex flex-col items-center gap-4 text-center">
        <h2 class="text-h2 font-semibold">{{ content.title }}</h2>
        <div class="relative w-full max-w-120">
          <svg
            [liteIcon]="magnifyingStrokeIcon"
            class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
          ></svg>
          <input liteInput [(value)]="text" type="search" [aria-label]="content.search" [attr.placeholder]="content.search" class="pl-9" />
        </div>
      </div>
      @if (!query()) {
        <ul class="grid gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
          @for (topic of content.topics; track topic.title; let i = $index) {
            <li>
              <a href="#" class="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
                <svg [liteIcon]="ICONS[i]" class="mb-2 size-5 text-link"></svg>
                <span class="text-small font-semibold">{{ topic.title }}</span>
                <span class="text-caption text-fg-muted">{{ topic.text }}</span>
              </a>
            </li>
          }
        </ul>
      }
      <section aria-labelledby="help-popular">
        <h3 id="help-popular" [class]="query() ? 'sr-only' : 'text-body font-semibold'">{{ content.popular }}</h3>
        <p role="status" class="text-small text-fg-muted empty:hidden">
          {{ query() ? content.results(articles().length, text().trim()) : null }}
        </p>
        <ul class="mt-2 divide-y divide-line">
          @for (article of articles(); track article) {
            <li class="py-3 text-small">
              <a liteLink href="#">{{ article }}</a>
            </li>
          }
        </ul>
      </section>
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted p-5">
        <div>
          <h3 class="text-body font-semibold">{{ content.contact }}</h3>
          <p class="text-small text-fg-muted">{{ content.contactText }}</p>
        </div>
        <button liteButton variant="secondary">{{ content.ask }}</button>
      </div>
    </div>
  `,
})
export class HelpCenter {
  protected readonly text = signal("");
  protected readonly query = computed(() => this.text().trim().toLowerCase());
  protected readonly articles = computed(() => content.articles.filter((article) => article.toLowerCase().includes(this.query())));
  protected readonly content = content;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly ICONS = ICONS;
}
