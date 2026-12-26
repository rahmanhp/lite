import { Component } from "@angular/core";
import { bookOpenStrokeIcon, colorPaletteStrokeIcon, rocketStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/components/ui/link";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "From the blog",
  all: "All articles",
  posts: [
    {
      tag: "Design",
      title: "How we chose five grays",
      text: "A small scale does more than a big one, if every step has a job.",
      author: "Ana Putri",
      initials: "AP",
      date: "18 Dec 2026",
      iso: "2026-12-18",
      minutes: "6 min read",
    },
    {
      tag: "Product",
      title: "Reports, rebuilt",
      text: "What changed, and why it loads twice as fast.",
      author: "Bima Surya",
      initials: "BS",
      date: "9 Dec 2026",
      iso: "2026-12-09",
      minutes: "4 min read",
    },
    {
      tag: "Guide",
      title: "Write a brief people read",
      text: "One page, four questions, no surprises.",
      author: "Dina Kusuma",
      initials: "DK",
      date: "27 Nov 2026",
      iso: "2026-11-27",
      minutes: "5 min read",
    },
  ],
} as const;

const COVERS = [
  { Icon: colorPaletteStrokeIcon, color: "bg-primary-subtle text-link" },
  { Icon: rocketStrokeIcon, color: "bg-success-subtle text-success" },
  { Icon: bookOpenStrokeIcon, color: "bg-warning-subtle text-warning" },
];

@Component({
  selector: "app-blog-list",
  imports: [Avatar, AvatarFallback, Badge, Icon, Link],
  host: { class: "contents" },
  template: `
    <section class="w-full @container">
      <div class="flex items-center justify-between gap-4">
        <h2 class="text-h3 font-semibold">{{ content.title }}</h2>
        <a liteLink href="#" class="shrink-0 text-small">{{ content.all }}</a>
      </div>
      <ul class="mt-6 grid gap-4 @sm:grid-cols-2 @sm:grid-rows-2">
        @for (post of content.posts; track post.title; let i = $index) {
          <li [class]="i === 0 ? '@sm:row-span-2' : undefined">
            <article
              class="relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-bg transition-colors hover:bg-muted has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring"
            >
              <!-- A cover in your colors: put your picture here. -->
              @if (i === 0) {
                <div aria-hidden="true" [class]="'flex min-h-40 flex-1 items-center justify-center ' + COVERS[i].color">
                  <svg [liteIcon]="COVERS[i].Icon" class="size-12"></svg>
                </div>
              }
              <div class="flex flex-col gap-2 p-5">
                <span liteBadge variant="outline" class="self-start">{{ post.tag }}</span>
                <h3 [class]="i === 0 ? 'text-h4 font-semibold' : 'text-body font-semibold'">
                  <a href="#" class="outline-none after:absolute after:inset-0">{{ post.title }}</a>
                </h3>
                <p class="text-small text-fg-muted">{{ post.text }}</p>
                <p class="mt-2 flex items-center gap-2 text-caption text-fg-muted">
                  <span liteAvatar [size]="24" aria-hidden="true">
                    <span liteAvatarFallback>{{ post.initials }}</span>
                  </span>
                  <span
                    >{{ post.author }} · <time [attr.datetime]="post.iso">{{ post.date }}</time> · {{ post.minutes }}</span
                  >
                </p>
              </div>
            </article>
          </li>
        }
      </ul>
    </section>
  `,
})
export class BlogList {
  protected readonly content = content;
  protected readonly COVERS = COVERS;
}
