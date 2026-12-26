<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Label } from "@/components/ui/label";
  import { Rating } from "@/components/ui/rating";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Textarea } from "@/components/ui/textarea";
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
      {
        id: "a",
        name: "Dina K.",
        date: "12 December 2026",
        stars: 5,
        text: "Warm light, and it stays where you put it. I read under it every evening.",
      },
      { id: "b", name: "Eko W.", date: "3 December 2026", stars: 4, text: "Good lamp for a small desk. The cable could be longer." },
      {
        id: "c",
        name: "Nadia R.",
        date: "20 November 2026",
        stars: 2,
        text: "Mine came with a scratch. The shop sent a new one within two days.",
      },
    ] as Review[],
  };

  /** What buyers think: the average, how the scores are spread (press a row to filter), and a short form to add your own. */

  let reviews = $state.raw(content.reviews);
  let only = $state<number | null>(null);
  let sort = $state("new");
  let writing = $state(false);
  let stars = $state(0);
  let missing = $state(false);
  let write = $state<HTMLButtonElement | null>(null);
  const shown = $derived(
    reviews
      .filter((review) => only === null || review.stars === only)
      .toSorted((a, b) => (sort === "high" ? b.stars - a.stars : sort === "low" ? a.stars - b.stars : 0)),
  );
  const close = () => {
    writing = false;
    stars = 0;
    missing = false;
    requestAnimationFrame(() => write?.focus());
  };
</script>

<div class="w-full max-w-240 @container">
  <h2 class="text-h4 font-semibold">{content.title}</h2>
  <div class="mt-5 grid gap-8 @min-[36rem]:grid-cols-[14rem_1fr]">
    <div class="flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <p class="text-h1 font-semibold tabular-nums">{content.average}</p>
        <div>
          <Rating readOnly value={content.average} />
          <p class="text-caption text-fg-muted">{content.based(content.total)}</p>
        </div>
      </div>
      <div role="group" aria-label={content.filter} class="flex flex-col">
        {#each content.counts as count, i (5 - i)}
          {@const score = 5 - i}
          <button
            type="button"
            aria-pressed={only === score}
            onclick={() => (only = only === score ? null : score)}
            class="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-caption transition-colors hover:bg-muted aria-pressed:bg-primary-subtle"
          >
            <span class="w-11 shrink-0 text-left">{content.stars(score)}</span>
            <span aria-hidden="true" class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <span class="block h-full rounded-full bg-primary" style:width={`${(count / content.total) * 100}%`}></span>
            </span>
            <span class="w-7 shrink-0 text-right text-fg-muted tabular-nums">{count}</span>
          </button>
        {/each}
      </div>
      {#if !writing}
        <Button bind:ref={write} variant="secondary" onclick={() => (writing = true)}>
          {content.write}
        </Button>
      {/if}
    </div>
    <div class="min-w-0">
      {#if writing}
        <form
          class="mb-6 flex flex-col gap-4 rounded-lg border border-line bg-bg p-4"
          onsubmit={(event) => {
            event.preventDefault();
            if (stars === 0) return (missing = true);
            const text = String(new FormData(event.currentTarget).get("text"));
            reviews = [{ id: `you-${reviews.length}`, name: content.you, date: content.now, stars, text }, ...reviews];
            only = null;
            sort = "new";
            close();
          }}
        >
          <div class="flex flex-col items-start gap-1.5">
            <p id="product-reviews-score" class="text-small font-medium">{content.score}</p>
            <Rating
              size="lg"
              aria-labelledby="product-reviews-score"
              aria-describedby="product-reviews-missing"
              value={stars}
              onValueChange={(value) => {
                stars = value;
                missing = false;
              }}
            />
            <p id="product-reviews-missing" role="alert" class="text-caption text-danger empty:hidden">
              {missing ? content.needScore : null}
            </p>
          </div>
          <div class="flex flex-col gap-1.5">
            <Label for="product-reviews-text">
              {content.text}
            </Label>
            <Textarea id="product-reviews-text" name="text" rows={3} required placeholder={content.placeholder} />
          </div>
          <div class="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onclick={close}>
              {content.cancel}
            </Button>
            <Button type="submit" size="sm">
              {content.send}
            </Button>
          </div>
        </form>
      {/if}
      <div class="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p role="status" class="flex items-center gap-1 text-small text-fg-muted">
          {#if only !== null}
            {content.only(content.stars(only))}
            <Button size="sm" variant="ghost" onclick={() => (only = null)}>
              {content.all}
            </Button>
          {/if}
        </p>
        <Select bind:value={sort}>
          <SelectTrigger size="sm" aria-label={content.sort} class="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {#each Object.entries(content.sorts) as [value, label] (value)}
              <SelectItem {value}>
                {label}
              </SelectItem>
            {/each}
          </SelectContent>
        </Select>
      </div>
      {#if shown.length > 0}
        <ul class="divide-y divide-line">
          {#each shown as review (review.id)}
            <li class={cn("flex flex-col gap-2 py-5", review.name === content.you && "animate-fade-in")}>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <Rating readOnly size="sm" value={review.stars} />
                <p class="text-caption text-fg-muted">{review.date}</p>
              </div>
              <p class="text-small">{review.text}</p>
              <p class="text-caption font-medium text-fg-muted">{review.name}</p>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="py-10 text-center text-small text-fg-muted">{content.none}</p>
      {/if}
    </div>
  </div>
</div>
