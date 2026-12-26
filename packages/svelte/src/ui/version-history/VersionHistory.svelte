<script lang="ts">
  import { ArrowCounterClockwiseStrokeIcon, TagStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Badge } from "../badge";
  import { Button } from "../button";
  import { PersonAvatar } from "../people-picker";
  import { Switch } from "../switch";
  import { LABELS, type Version, type VersionHistoryProps } from "./version-history";

  /** Earlier versions of a document: who changed it and when. Choose one to look at it, then bring it back if it was better. */
  let {
    ref = $bindable(null),
    versions,
    defaultValue,
    onValueChange,
    onRestore,
    labels,
    class: className,
    value = $bindable(defaultValue ?? versions[0]?.id ?? ""),
    ...rest
  }: WithRef<VersionHistoryProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const current = $derived(versions[0]?.id ?? "");
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  let named = $state(false);
  let list = $state<HTMLDivElement | null>(null);
  const shown = $derived(versions.filter((version) => !named || version.name));
  const groups = $derived.by(() => {
    const groups: { day?: string; versions: Version[] }[] = [];
    for (const version of shown) {
      const last = groups[groups.length - 1];
      if (last && last.day === version.day) last.versions.push(version);
      else groups.push({ day: version.day, versions: [version] });
    }
    return groups;
  });
  const onKeyDown = (event: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const buttons = Array.from(list?.querySelectorAll<HTMLElement>("[data-version]") ?? []);
    const at = buttons.indexOf(event.target as HTMLElement);
    if (!by || at < 0) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, at + by))].focus();
  };
</script>

<section
  bind:this={ref}
  data-slot="version-history"
  aria-label={l.history}
  class={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
    <h3 class="text-small font-semibold text-fg">{l.history}</h3>
    <label class="flex cursor-pointer items-center gap-2 text-caption text-fg-muted">
      {l.named}
      <Switch bind:checked={named} />
    </label>
  </div>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div bind:this={list} onkeydown={onKeyDown} class="flex max-h-96 flex-col gap-3 overflow-y-auto p-2">
    {#if shown.length === 0}
      <p class="py-8 text-center text-small text-fg-muted">{l.none}</p>
    {/if}
    {#each groups as group, g (group.day ?? g)}
      <div class="flex flex-col gap-1">
        {#if group.day}
          <h4 class="px-2 pt-1 text-caption font-medium text-fg-muted">{group.day}</h4>
        {/if}
        <ul role="list" class="flex flex-col gap-1">
          {#each group.versions as version (version.id)}
            {@const chosen = version.id === value}
            {@const people = version.authors.map((author) => author.name).join(", ")}
            <li class={cn("rounded-md transition-colors", chosen ? "bg-primary-subtle" : "hover:bg-muted")}>
              <button
                type="button"
                data-version=""
                aria-current={chosen || undefined}
                onclick={() => setValue(version.id)}
                class="flex w-full cursor-pointer flex-col gap-1.5 rounded-md p-2.5 text-left"
              >
                <span class="flex w-full items-center gap-2 text-small font-medium text-fg">
                  {#if version.name}
                    <TagStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-link" />
                  {/if}
                  <span class="min-w-0 truncate">{version.name ?? version.time}</span>
                  {#if version.id === current}
                    <Badge variant={chosen ? "default" : "secondary"}>
                      {l.current}
                    </Badge>
                  {/if}
                  {#if version.name}
                    <time datetime={version.dateTime} class="ml-auto shrink-0 text-caption font-regular text-fg-muted">{version.time}</time>
                  {/if}
                </span>
                {#if version.summary}
                  <span class="text-caption text-fg-muted">{version.summary}</span>
                {/if}
                <span class="flex min-w-0 max-w-full items-center gap-1.5 text-caption text-fg-muted">
                  <span class="flex shrink-0 -space-x-1.5">
                    {#each version.authors.slice(0, 3) as author (author.id)}
                      <PersonAvatar person={author} class="size-5 ring-2 ring-bg" />
                    {/each}
                  </span>
                  <span class="truncate">{people}</span>
                </span>
              </button>{#if chosen && onRestore && version.id !== current}
                <div class="animate-fade-in px-2.5 pb-2.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`${l.restore}: ${version.name ?? version.time}`}
                    onclick={() => onRestore(version)}
                  >
                    <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
                    {l.restore}
                  </Button>
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
</section>
