import { Component, ElementRef, signal, viewChild } from "@angular/core";
import { bookmarkStrokeIcon, shareStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  topic: "Design",
  title: "Color is the last thing we choose",
  lead: "Why our screens start in gray, and what happens when the first color comes in.",
  author: "Nadia Lestari",
  initials: "NL",
  meta: "18 December 2026 · 4 min read",
  size: "Text size",
  sizes: { small: "Small", normal: "Normal", large: "Large" },
  save: "Save for later",
  share: "Share",
  sections: [
    {
      title: "Start with the order",
      text: [
        "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder than it should.",
        "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
      ],
    },
    {
      title: "Then add one color",
      text: [
        "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
        "We count them. More than one filled button on a screen means that we have not decided yet.",
      ],
    },
    { quote: "A color that means everything means nothing." },
    {
      title: "Check it without color",
      text: [
        "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
        "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print the page.",
      ],
    },
    {
      title: "What changed for us",
      text: [
        "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an hour.",
        "Dark mode came almost for free, because the order never depended on a color.",
      ],
    },
  ],
};

const TEXT = { small: "text-small", normal: "text-body", large: "text-h6 font-regular" };

/** An article to read in peace: a line that shows how far you are, three text sizes and a way back up. */
@Component({
  selector: "app-article-reader",
  imports: [Avatar, AvatarFallback, Icon, IconButton, ScrollProgress, ScrollToTop, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="relative w-full overflow-hidden rounded-lg border border-line bg-bg @container">
      <div
        #areaRef
        tabindex="0"
        role="region"
        [attr.aria-label]="content.title"
        class="h-140 overflow-y-auto focus-visible:-outline-offset-2"
      >
        <div liteScrollProgress [target]="area()"></div>
        <article class="mx-auto flex max-w-160 flex-col gap-6 px-5 py-8">
          <header class="flex flex-col gap-3">
            <p class="text-small font-medium text-link">{{ content.topic }}</p>
            <h2 class="text-h3 font-semibold text-balance">{{ content.title }}</h2>
            <p class="text-body text-fg-muted">{{ content.lead }}</p>
            <div class="flex flex-wrap items-center gap-3 border-y border-line py-3">
              <span liteAvatar aria-hidden="true" [size]="40">
                <span liteAvatarFallback>{{ content.initials }}</span>
              </span>
              <div class="min-w-0 flex-1 basis-45">
                <p class="text-small font-medium">{{ content.author }}</p>
                <p class="text-caption text-fg-muted">{{ content.meta }}</p>
              </div>
              <div
                liteToggleGroup
                type="single"
                size="sm"
                [aria-label]="content.size"
                [value]="size()"
                (valueChange)="$event ? size.set($any($event)) : null"
              >
                @for (item of Object.entries(content.sizes); track item[0]) {
                  @let id = item[0]; @let label = item[1];
                  <button liteToggleGroupItem [value]="id" [aria-label]="label">
                    <span aria-hidden="true" [class]="cn({ small: 'text-caption', normal: 'text-small', large: 'text-h6' }[id])">A</span>
                  </button>
                }
              </div>
              <div class="flex">
                <button
                  liteIconButton
                  size="sm"
                  [aria-label]="content.save"
                  [aria-pressed]="saved()"
                  class="aria-pressed:text-link"
                  (click)="saved.set(!saved())"
                >
                  <svg [liteIcon]="bookmarkStrokeIcon"></svg>
                </button>
                <button liteIconButton size="sm" [aria-label]="content.share">
                  <svg [liteIcon]="shareStrokeIcon"></svg>
                </button>
              </div>
            </div>
          </header>
          @for (section of content.sections; track section.quote ? section.quote : section.title) {
            @if (section.quote) {
              <blockquote class="border-l-2 border-primary pl-4 text-h5 font-medium">{{ section.quote }}</blockquote>
            } @else {
              <section class="flex flex-col gap-3">
                <h3 class="text-h5 font-semibold">{{ section.title }}</h3>
                @for (text of section.text; track text) {
                  <p [class]="TEXT[size()]">{{ text }}</p>
                }
              </section>
            }
          }
        </article>
      </div>
      <button liteScrollToTop [target]="area()" class="absolute right-4 bottom-4"></button>
    </div>
  `,
})
export class ArticleReader {
  // The example scrolls in its own box. Leave out `target` on a page of its own, and the page is measured instead.
  private readonly areaRef = viewChild<unknown, ElementRef<HTMLDivElement>>("areaRef", { read: ElementRef });
  protected readonly area = elementOf(this.areaRef);
  protected readonly size = signal<keyof typeof TEXT>("normal");
  protected readonly saved = signal(false);
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly cn = cn;
  protected readonly bookmarkStrokeIcon = bookmarkStrokeIcon;
  protected readonly shareStrokeIcon = shareStrokeIcon;
  protected readonly TEXT = TEXT;
}
