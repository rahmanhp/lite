<script lang="ts">
  import Status from "./Status.svelte";
  import { ArchiveStrokeIcon, EnvelopeOpenStrokeIcon, EnvelopeStrokeIcon, TrashStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { SwipeRow } from "@/components/ui/swipe-row";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  const r = c.row;
  let items = $state.raw(r.items.map((item) => ({ ...item, unread: item.unread as boolean })));
  const remove = (id: string) => (items = items.filter((item) => item.id !== id));
</script>

{#if items.length === 0}
  <div class="flex flex-col items-center gap-3">
    <Status>
      {r.empty}
    </Status>
    <Button variant="secondary" size="sm" onclick={() => (items = r.items.map((item) => ({ ...item, unread: item.unread as boolean })))}>
      {c.again}
    </Button>
  </div>
{:else}
  <ul aria-label={r.label} class="w-full max-w-100 divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
    {#each items as item (item.id)}
      {#snippet icon()}
        <EnvelopeOpenStrokeIcon />
      {/snippet}
      {#snippet icon2()}
        <EnvelopeStrokeIcon />
      {/snippet}
      {#snippet icon3()}
        <ArchiveStrokeIcon />
      {/snippet}
      {#snippet icon4()}
        <TrashStrokeIcon />
      {/snippet}
      <li>
        <SwipeRow
          leading={[
            {
              label: item.unread ? r.read : r.unread,
              icon: item.unread ? icon : icon2,
              tone: "primary",
              onSelect: () => (items = items.map((one) => (one.id === item.id ? { ...one, unread: !one.unread } : one))),
            },
          ]}
          trailing={[
            { label: r.archive, icon: icon3, onSelect: () => remove(item.id) },
            { label: r.delete, icon: icon4, tone: "danger", onSelect: () => remove(item.id) },
          ]}
        >
          <div class="flex items-center gap-3 px-4 py-3">
            <span class={cn("size-2 shrink-0 rounded-full", item.unread && "bg-primary")}></span>
            <span class="min-w-0">
              <span class={cn("block truncate text-small text-fg", item.unread && "font-medium")}>{item.from}</span><span
                class="block truncate text-caption text-fg-muted"
              >
                {item.text}
              </span>
            </span>
          </div>
        </SwipeRow>
      </li>
    {/each}
  </ul>
{/if}
