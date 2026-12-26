/** @jsxImportSource preact */
import { bookmarkStrokeIcon, shareStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const BookmarkStrokeIcon = createIcon(bookmarkStrokeIcon);
const ShareStrokeIcon = createIcon(shareStrokeIcon);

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
    { title: "Start with the order", text: ["Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder than it should.", "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week."] },
    { title: "Then add one color", text: ["The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.", "We count them. More than one filled button on a screen means that we have not decided yet."] },
    { quote: "A color that means everything means nothing." },
    { title: "Check it without color", text: ["Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.", "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print the page."] },
    { title: "What changed for us", text: ["Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an hour.", "Dark mode came almost for free, because the order never depended on a color."] },
  ],
};
const TEXT = { small: "text-small", normal: "text-body", large: "text-h6 font-regular" };
/** An article to read in peace: a line that shows how far you are, three text sizes and a way back up. */
export function ArticleReader() {
  // The example scrolls in its own box. Leave out `target` on a page of its own, and the page is measured instead.
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<keyof typeof TEXT>("normal");
  const [saved, setSaved] = useState(false);
  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-line bg-bg @container">
      <div ref={area} tabIndex={0} role="region" aria-label={content.title} className="h-140 overflow-y-auto focus-visible:-outline-offset-2">
        <ScrollProgress target={area} />
        <article className="mx-auto flex max-w-160 flex-col gap-6 px-5 py-8">
          <header className="flex flex-col gap-3">
            <p className="text-small font-medium text-link">{content.topic}</p>
            <h2 className="text-h3 font-semibold text-balance">{content.title}</h2>
            <p className="text-body text-fg-muted">{content.lead}</p>
            <div className="flex flex-wrap items-center gap-3 border-y border-line py-3">
              <Avatar aria-hidden="true" size={40}>
                <AvatarFallback>{content.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 basis-45">
                <p className="text-small font-medium">{content.author}</p>
                <p className="text-caption text-fg-muted">{content.meta}</p>
              </div>
              <ToggleGroup type="single" size="sm" aria-label={content.size} value={size} onValueChange={(value) => value && setSize(value as keyof typeof TEXT)}>
                {Object.entries(content.sizes).map(([id, label]) => (
                  <ToggleGroupItem key={id} value={id} aria-label={label}>
                    <span aria-hidden="true" className={cn({ small: "text-caption", normal: "text-small", large: "text-h6" }[id])}>
                      A
                    </span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <div className="flex">
                <IconButton size="sm" aria-label={content.save} aria-pressed={saved} className="aria-pressed:text-link" onClick={() => setSaved(!saved)}>
                  <BookmarkStrokeIcon />
                </IconButton>
                <IconButton size="sm" aria-label={content.share}>
                  <ShareStrokeIcon />
                </IconButton>
              </div>
            </div>
          </header>
          {content.sections.map((section) =>
            section.quote ? (
              <blockquote key={section.quote} className="border-l-2 border-primary pl-4 text-h5 font-medium">
                {section.quote}
              </blockquote>
            ) : (
              <section key={section.title} className="flex flex-col gap-3">
                <h3 className="text-h5 font-semibold">{section.title}</h3>
                {section.text?.map((text) => (
                  <p key={text} className={TEXT[size]}>
                    {text}
                  </p>
                ))}
              </section>
            ),
          )}
        </article>
      </div>
      <ScrollToTop target={area} className="absolute right-4 bottom-4" />
    </div>
  );
}
