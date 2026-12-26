<script lang="ts">
  import { cn } from "@/lib/cn";
  import { isCalm, useInView } from "../effect-utils";
  import { LETTERS, type TextScrambleProps } from "./text-scramble";

  /**
   * Text whose letters roll through random signs until they are right, from left to right. Every letter keeps its own
   * width, so nothing around it moves.
   */
  let {
    as: Tag = "span",
    trigger = "view",
    duration = 900,
    letters = LETTERS,
    class: className,
    onpointerenter,
    text,
    ...rest
  }: TextScrambleProps = $props();

  let ref = $state<HTMLElement | null>(null);
  const seen = useInView(() => ref);
  let rolling = $state<string | null>(null);
  let frame = 0;
  const roll = () => {
    cancelAnimationFrame(frame);
    if (isCalm()) return;
    const start = performance.now();
    let last = 0;
    const step = (now: number) => {
      const done = Math.max(0, (now - start) / duration);
      if (done >= 1) return (rolling = null);
      if (now - last > 45) {
        last = now;
        const right = Math.floor(done * text.length);
        rolling = [...text]
          .map((letter, i) => (i < right || /\s/.test(letter) ? letter : letters[Math.floor(Math.random() * letters.length)]))
          .join("");
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  let first = true;
  $effect(() => {
    if (!seen.current) return;
    if (trigger === "view" || !first) roll();
    first = false;
    return () => cancelAnimationFrame(frame);
  });
  // While a new text comes in, the old roll can be of another length.
  const shown = $derived(rolling && rolling.length === text.length ? rolling : null);
  // Words and the spaces between them, each with its place in the text, so that words never break.
  const parts = $derived(text.split(/(\s+)/).map((word, w, all) => ({ word, from: all.slice(0, w).join("").length })));
</script>

<svelte:element
  this={Tag}
  bind:this={ref}
  data-slot="text-scramble"
  data-rolling={shown !== null || undefined}
  class={cn(className)}
  onpointerenter={(event: PointerEvent) => {
    onpointerenter?.(event as never);
    if (trigger === "hover") roll();
  }}
  {...rest}
>
  <span class="sr-only">{text}</span>
  <span aria-hidden="true">
    {#each parts as { word, from }, w}
      {#if /^\s*$/.test(word)}
        {word}
      {:else}
        <span class="inline-block whitespace-nowrap">
          {#each [...word] as letter, i}
            {@const now = shown?.[from + i] ?? letter}
            <span class="relative inline-block">
              <span class={cn(now !== letter && "invisible")}>{letter}</span>{#if now !== letter}
                <span class="absolute inset-0 flex justify-center text-fg-muted">
                  {now}
                </span>
              {/if}
            </span>
          {/each}
        </span>
      {/if}
    {/each}
  </span>
</svelte:element>
