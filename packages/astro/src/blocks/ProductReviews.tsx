/** @jsxImportSource preact */
import { useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Label } from "@/components/ui/label/preact";
import { Rating } from "@/components/ui/rating/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { cn } from "@/lib/cn";

type Review = { id: string; name: string; date: string; stars: number; text: string };
/** Example content: replace it with your own. */
const content = {
  title: "Reviews of the desk lamp",
  average: 4.6,
  total: 212,
  based: (count: number) => `From ${count} buyers`,
  /** Buyers who gave 5, 4, 3, 2 and 1 stars. */
  counts: [152, 41, 12, 4, 3],
  filter: "Show reviews by score",
  stars: (stars: number) => (stars === 1 ? "1 star" : `${stars} stars`),
  only: (stars: string) => `Only ${stars}`,
  all: "Show all",
  write: "Write a review",
  score: "Your score",
  text: "Your review",
  placeholder: "What do you use it for? What would you change?",
  needScore: "Choose a score first.",
  send: "Post review",
  cancel: "Cancel",
  you: "You",
  now: "Just now",
  sort: "Sort by",
  sorts: { new: "Newest", high: "Highest score", low: "Lowest score" },
  none: "No one wrote a review with this score yet.",
  reviews: [
    { id: "a", name: "Dina K.", date: "12 December 2026", stars: 5, text: "Warm light, and it stays where you put it. I read under it every evening." },
    { id: "b", name: "Eko W.", date: "3 December 2026", stars: 4, text: "Good lamp for a small desk. The cable could be longer." },
    { id: "c", name: "Nadia R.", date: "20 November 2026", stars: 2, text: "Mine came with a scratch. The shop sent a new one within two days." },
  ] as Review[],
};
/** What buyers think: the average, how the scores are spread (press a row to filter), and a short form to add your own. */
export function ProductReviews() {
  const [reviews, setReviews] = useState(content.reviews);
  const [only, setOnly] = useState<number | null>(null);
  const [sort, setSort] = useState("new");
  const [writing, setWriting] = useState(false);
  const [stars, setStars] = useState(0);
  const [missing, setMissing] = useState(false);
  const write = useRef<HTMLButtonElement>(null);
  const shown = reviews
    .filter((review) => only === null || review.stars === only)
    .toSorted((a, b) => (sort === "high" ? b.stars - a.stars : sort === "low" ? a.stars - b.stars : 0));
  const close = () => {
    setWriting(false);
    setStars(0);
    setMissing(false);
    requestAnimationFrame(() => write.current?.focus());
  };
  return (
    <div className="w-full max-w-240 @container">
      <h2 className="text-h4 font-semibold">{content.title}</h2>
      <div className="mt-5 grid gap-8 @min-[36rem]:grid-cols-[14rem_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <p className="text-h1 font-semibold tabular-nums">{content.average}</p>
            <div>
              <Rating readOnly value={content.average} />
              <p className="text-caption text-fg-muted">{content.based(content.total)}</p>
            </div>
          </div>
          <div role="group" aria-label={content.filter} className="flex flex-col">
            {content.counts.map((count, i) => {
              const score = 5 - i;
              return (
                <button
                  key={score}
                  type="button"
                  aria-pressed={only === score}
                  onClick={() => setOnly(only === score ? null : score)}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-caption transition-colors hover:bg-muted aria-pressed:bg-primary-subtle"
                >
                  <span className="w-11 shrink-0 text-left">{content.stars(score)}</span>
                  <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / content.total) * 100}%` }} />
                  </span>
                  <span className="w-7 shrink-0 text-right text-fg-muted tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
          {!writing && (
            <Button ref={write} variant="secondary" onClick={() => setWriting(true)}>
              {content.write}
            </Button>
          )}
        </div>
        <div className="min-w-0">
          {writing && (
            <form
              className="mb-6 flex flex-col gap-4 rounded-lg border border-line bg-bg p-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (stars === 0) return setMissing(true);
                const text = String(new FormData(event.currentTarget).get("text"));
                setReviews([{ id: `you-${reviews.length}`, name: content.you, date: content.now, stars, text }, ...reviews]);
                setOnly(null);
                setSort("new");
                close();
              }}
            >
              <div className="flex flex-col items-start gap-1.5">
                <p id="product-reviews-score" className="text-small font-medium">
                  {content.score}
                </p>
                <Rating
                  size="lg"
                  aria-labelledby="product-reviews-score"
                  aria-describedby="product-reviews-missing"
                  value={stars}
                  onValueChange={(value) => {
                    setStars(value);
                    setMissing(false);
                  }}
                />
                <p id="product-reviews-missing" role="alert" className="text-caption text-danger empty:hidden">
                  {missing ? content.needScore : null}
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="product-reviews-text">{content.text}</Label>
                <Textarea id="product-reviews-text" name="text" rows={3} required placeholder={content.placeholder} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" size="sm" variant="ghost" onClick={close}>
                  {content.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {content.send}
                </Button>
              </div>
            </form>
          )}
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
            <p role="status" className="flex items-center gap-1 text-small text-fg-muted">
              {only !== null && (
                <>
                  {content.only(content.stars(only))}
                  <Button size="sm" variant="ghost" onClick={() => setOnly(null)}>
                    {content.all}
                  </Button>
                </>
              )}
            </p>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger size="sm" aria-label={content.sort} className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(content.sorts).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {shown.length > 0 ? (
            <ul className="divide-y divide-line">
              {shown.map((review) => (
                <li key={review.id} className={cn("flex flex-col gap-2 py-5", review.name === content.you && "animate-fade-in")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Rating readOnly size="sm" value={review.stars} />
                    <p className="text-caption text-fg-muted">{review.date}</p>
                  </div>
                  <p className="text-small">{review.text}</p>
                  <p className="text-caption font-medium text-fg-muted">{review.name}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-small text-fg-muted">{content.none}</p>
          )}
        </div>
      </div>
    </div>
  );
}
