<script lang="ts">
  import Status from "./Status.svelte";
  import { ArchiveStrokeIcon, DownloadStrokeIcon } from "@liteds/icons-svelte";
  import { ActionBar } from "@/components/ui/action-bar";
  import { Button } from "@/components/ui/button";
  import { Checkbox } from "@/components/ui/checkbox";
  import { fill } from "@/components/ui/input-utils";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  const a = c.actionBar;
  let items = $state.raw<readonly (typeof a.items)[number][]>(a.items);
  let picked = $state.raw<string[]>([a.items[0].id, a.items[1].id]);
</script>

<div class="relative w-full max-w-120 pb-20 text-left">
  {#if items.length === 0}
    <div class="flex flex-col items-center gap-3 py-8">
      <Status>
        {a.empty}
      </Status>
      <Button variant="secondary" size="sm" onclick={() => (items = a.items)}>
        {c.again}
      </Button>
    </div>
  {:else}
    <ul aria-label={a.list} class="divide-y divide-line rounded-lg border border-line bg-bg">
      {#each items as item (item.id)}
        <li class={cn("flex items-center gap-3 px-4 py-3 text-small text-fg", picked.includes(item.id) && "bg-primary-subtle")}>
          <Checkbox
            aria-label={fill(a.select, { title: item.title })}
            checked={picked.includes(item.id)}
            onCheckedChange={(on) => (picked = on ? [...picked, item.id] : picked.filter((id) => id !== item.id))}
          />
          <span class="flex-1 font-medium">
            {item.title}
          </span>
          <span class="text-fg-muted tabular-nums">{item.detail}</span>
        </li>
      {/each}
    </ul>
  {/if}<ActionBar position="absolute" count={picked.length} onClear={() => (picked = [])}>
    <Button variant="ghost" size="sm" class="max-sm:px-2">
      <DownloadStrokeIcon aria-hidden="true" />
      <span class="max-sm:sr-only">{a.download}</span>
    </Button>
    <Button
      variant="ghost"
      size="sm"
      class="max-sm:px-2"
      onclick={() => {
        items = items.filter((item) => !picked.includes(item.id));
        picked = [];
      }}
    >
      <ArchiveStrokeIcon aria-hidden="true" />
      <span class="max-sm:sr-only">{a.archive}</span>
    </Button>
  </ActionBar>
</div>
