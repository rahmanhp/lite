import { BookOpenStrokeIcon, ColorPaletteStrokeIcon, RocketStrokeIcon } from "@liteds/icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "From the blog",
  all: "All articles",
  posts: [
    { tag: "Design", title: "How we chose five grays", text: "A small scale does more than a big one, if every step has a job.", author: "Ana Putri", initials: "AP", date: "18 Dec 2026", iso: "2026-12-18", minutes: "6 min read" },
    { tag: "Product", title: "Reports, rebuilt", text: "What changed, and why it loads twice as fast.", author: "Bima Surya", initials: "BS", date: "9 Dec 2026", iso: "2026-12-09", minutes: "4 min read" },
    { tag: "Guide", title: "Write a brief people read", text: "One page, four questions, no surprises.", author: "Dina Kusuma", initials: "DK", date: "27 Nov 2026", iso: "2026-11-27", minutes: "5 min read" },
  ],
} as const;
const COVERS = [
  { Icon: ColorPaletteStrokeIcon, color: "bg-primary-subtle text-link" },
  { Icon: RocketStrokeIcon, color: "bg-success-subtle text-success" },
  { Icon: BookOpenStrokeIcon, color: "bg-warning-subtle text-warning" },
];

/** The newest article large, the next ones beside it. The whole card opens the article. */
export function BlogList() {
  return (
    <section className="w-full @container">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-h3 font-semibold">{content.title}</h2>
        <Link href="#" className="shrink-0 text-small">
          {content.all}
        </Link>
      </div>
      <ul className="mt-6 grid gap-4 @sm:grid-cols-2 @sm:grid-rows-2">
        {content.posts.map((post, i) => {
          const { Icon, color } = COVERS[i];
          const main = i === 0;
          return (
            <li key={post.title} className={main ? "@sm:row-span-2" : undefined}>
              <article className="relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-bg transition-colors hover:bg-muted has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
                {/* A cover in your colors: put your picture here. */}
                {main && (
                  <div aria-hidden="true" className={`flex min-h-40 flex-1 items-center justify-center ${color}`}>
                    <Icon className="size-12" />
                  </div>
                )}
                <div className="flex flex-col gap-2 p-5">
                  <Badge variant="outline" className="self-start">
                    {post.tag}
                  </Badge>
                  <h3 className={main ? "text-h4 font-semibold" : "text-body font-semibold"}>
                    <a href="#" className="outline-none after:absolute after:inset-0">
                      {post.title}
                    </a>
                  </h3>
                  <p className="text-small text-fg-muted">{post.text}</p>
                  <p className="mt-2 flex items-center gap-2 text-caption text-fg-muted">
                    <Avatar size={24} aria-hidden="true">
                      <AvatarFallback>{post.initials}</AvatarFallback>
                    </Avatar>
                    <span>
                      {post.author} · <time dateTime={post.iso}>{post.date}</time> · {post.minutes}
                    </span>
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
