<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Avatar, AvatarFallback, AvatarImage } from "../avatar";
  import { Button } from "../button";
  import { fill } from "../input-utils";
  import { initialsOf } from "../people-picker";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import { colorOf, LABELS, type PresenceBarProps, type PresentPerson } from "./presence-bar";

  /** Who has the same page open. Press the pictures for the names, and to follow someone. */
  let {
    ref = $bindable(null),
    people,
    max = 4,
    following = null,
    onFollow,
    labels,
    class: className,
    ...others
  }: WithRef<PresenceBarProps, "button"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const shown = $derived(people.slice(0, people.length > max ? max - 1 : max));
  const rest = $derived(people.length - shown.length);
  const here = $derived(people.length === 1 ? l.oneHere : fill(l.here, { count: people.length }));
</script>

{#snippet picture(person: PresentPerson, i: number, className?: string)}
  <span
    style:box-shadow={`0 0 0 2px ${colorOf(person, i)}`}
    class={cn(
      "relative flex size-7 animate-spring-in rounded-full bg-bg",
      person.id === following && "outline-2 outline-offset-3 outline-link",
      className,
    )}
  >
    <Avatar
      aria-hidden="true"
      class={cn(
        "size-7 border-2 border-bg text-caption-sm font-semibold",
        person.state === "idle" && "grayscale *:bg-muted *:text-fg-muted",
      )}
    >
      {#if person.src}
        <AvatarImage src={person.src} alt="" />
      {/if}
      <AvatarFallback>
        {initialsOf(person.name)}
      </AvatarFallback>
    </Avatar>
  </span>
{/snippet}

<Popover>
  <PopoverTrigger>
    {#snippet child({ props })}
      <button
        {...props}
        bind:this={ref}
        type="button"
        data-slot="presence-bar"
        class={cn(
          "relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-1.5 transition-colors hover:bg-muted",
          className,
        )}
        {...others}
      >
        <span class="sr-only">{here}</span>
        {#each shown as person, i}
          {@render picture(person, i)}
        {/each}
        {#if rest > 0}
          <span
            aria-hidden="true"
            class="flex h-7 min-w-7 items-center justify-center rounded-full bg-muted px-1.5 text-caption font-semibold text-fg-muted tabular-nums"
          >
            +{rest}
          </span>
        {/if}
      </button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent align="end" aria-label={here} collisionPadding={8} class="w-72 gap-1 p-2">
    <p class="px-2 py-1 text-caption font-medium text-fg-muted">{here}</p>
    <ul role="list" class="flex max-h-72 flex-col overflow-y-auto">
      {#each people as person, i (person.id)}
        <li class="flex min-h-12 items-center gap-3 rounded-md px-2">
          {@render picture(person, i, "shrink-0")}
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-medium text-fg">
              {person.name}{#if person.you}
                <span class="font-regular text-fg-muted">{" "}({l.you})</span>
              {/if}
            </span>
            <span class="truncate text-caption text-fg-muted">
              {[person.state === "idle" ? l.idle : l.active, person.detail].filter(Boolean).join(" · ")}
            </span>
          </span>
          {#if onFollow && !person.you}
            <Button
              size="sm"
              variant={person.id === following ? "secondary" : "ghost"}
              aria-label={`${person.id === following ? l.following : l.follow}: ${person.name}`}
              onclick={() => onFollow(person.id === following ? null : person.id)}
            >
              {person.id === following ? l.following : l.follow}
            </Button>
          {/if}
        </li>
      {/each}
    </ul>
  </PopoverContent>
</Popover>
