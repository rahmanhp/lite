<script lang="ts">
  import { Badge } from "@/components/ui/badge";
  import { Link } from "@/components/ui/link";

  /** Example content: replace it with your own. */
  const content = {
    title: "What is new",
    lead: "Every change that reaches you, newest first.",
    follow: "Follow by email",
    kinds: { new: "New", better: "Better", fixed: "Fixed" },
    releases: [
      {
        version: "4.2",
        date: "18 December 2026",
        iso: "2026-12-18",
        title: "Reports you can share",
        changes: [
          { kind: "new", text: "Send a report as a link that opens without an account." },
          { kind: "better", text: "Projects with many files open twice as fast." },
          { kind: "fixed", text: "Dates no longer move by a day when you travel." },
        ],
      },
      {
        version: "4.1",
        date: "2 December 2026",
        iso: "2026-12-02",
        title: "Quiet hours",
        changes: [
          { kind: "new", text: "Pick the hours in which nothing rings." },
          { kind: "fixed", text: "Comments keep their line breaks." },
        ],
      },
    ],
  } as const;

  const TONES = { new: "success", better: "outline", fixed: "secondary" } as const;

  /** Releases down a line, each with its date and what is new, better or fixed. */
</script>

<section class="w-full max-w-180 @container">
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 class="text-h3 font-semibold">{content.title}</h2>
      <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
    </div>
    <Link href="#" class="text-small">
      {content.follow}
    </Link>
  </div>
  <ol class="mt-8">
    {#each content.releases as release (release.version)}
      <li class="grid gap-x-8 @min-[34rem]:grid-cols-[8rem_1fr]">
        <div class="flex flex-wrap items-baseline gap-x-3 pb-2 @min-[34rem]:flex-col @min-[34rem]:pb-0">
          <span class="text-small font-semibold">{release.version}</span>
          <time datetime={release.iso} class="text-caption text-fg-muted">{release.date}</time>
        </div>
        <div class="relative border-l border-line pb-10 pl-6">
          <span aria-hidden="true" class="absolute top-2 -left-1 size-2 rounded-full bg-primary"></span>
          <h3 class="text-h5 font-semibold">{release.title}</h3>
          <ul class="mt-4 flex flex-col gap-3">
            {#each release.changes as change (change.text)}
              <li class="flex items-start gap-3 text-small">
                <Badge variant={TONES[change.kind]} class="w-14 shrink-0 justify-center">
                  {content.kinds[change.kind]}
                </Badge>
                {change.text}
              </li>
            {/each}
          </ul>
        </div>
      </li>
    {/each}
  </ol>
</section>
