<script lang="ts">
  import { BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Progress } from "@/components/ui/progress";
  import { Switch } from "@/components/ui/switch";

  /** Example content: replace it with your own. */
  const content = {
    title: "Knowledge",
    lead: "What the assistant can read when it answers.",
    add: "Add source",
    use: (name: string) => `Use ${name}`,
    statuses: { ready: "Up to date", syncing: "Reading", error: "Needs attention" },
    progress: (name: string) => `Reading ${name}`,
    retry: "Sign in again",
    sources: [
      { name: "Company handbook", ready: "42 pages, read today at 8:00", error: "", status: "ready", on: true },
      { name: "Project files", ready: "318 files, read just now", error: "", status: "syncing", on: true },
      {
        name: "Help center",
        ready: "96 articles, read just now",
        error: "The sign-in has expired, so answers may be out of date.",
        status: "error",
        on: true,
      },
    ],
  } as const;

  const ICONS = [BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon];

  const TONES = { ready: "success", syncing: "secondary", error: "warning" } as const;

  type Status = keyof typeof TONES;

  /** The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out. */

  let status = $state.raw<Status[]>(content.sources.map((source) => source.status));
  let done = $state.raw<number[]>(content.sources.map((_, i) => (i === 1 ? 60 : 0)));
  // The example reads a little every moment. Use the progress of your own sync instead.
  $effect(() => {
    const at = status.indexOf("syncing");
    if (at < 0) return;
    const timer = setTimeout(() => {
      if (done[at] < 100) done = done.map((value, i) => (i === at ? value + 10 : value));
      else status = status.map((value, i) => (i === at ? "ready" : value));
    }, 600);
    return () => clearTimeout(timer);
  });
</script>

<Card class="w-full max-w-160 gap-4 p-4 sm:p-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{content.title}</h2>
      <p class="text-small text-fg-muted">{content.lead}</p>
    </div>
    <Button size="sm">
      <PlusStrokeIcon aria-hidden="true" />
      {content.add}
    </Button>
  </div>
  <ul class="divide-y divide-line">
    {#each content.sources as source, i (source.name)}
      {@const Icon = ICONS[i]}
      {@const now = status[i]}
      <li class="flex items-start gap-3 py-4">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
          <Icon aria-hidden="true" class="size-5" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <p class="flex flex-wrap items-center gap-2 text-small font-medium">
            {source.name}
            <Badge variant={TONES[now]}>
              {content.statuses[now]}
            </Badge>
          </p>
          {#if now === "syncing"}
            <Progress value={done[i]} aria-label={content.progress(source.name)} class="my-1 max-w-60" />
          {/if}
          {#if now === "ready"}
            <p class="text-caption text-fg-muted">{source.ready}</p>
          {/if}
          {#if now === "error"}
            <p class="text-caption text-fg-muted">{source.error}</p>
            <Button
              size="sm"
              variant="secondary"
              class="self-start"
              onclick={() => (status = status.map((value, at) => (at === i ? "syncing" : value)))}
            >
              {content.retry}
            </Button>
          {/if}
        </div>
        <Switch defaultChecked={source.on} aria-label={content.use(source.name)} class="mt-0.5 shrink-0" />
      </li>
    {/each}
  </ul>
</Card>
