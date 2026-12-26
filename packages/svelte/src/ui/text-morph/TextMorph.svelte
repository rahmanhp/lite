<script lang="ts">
  import { flip } from "svelte/animate";
  import { backOut } from "svelte/easing";
  import { scale } from "svelte/transition";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useCalm } from "../effect-utils";
  import type { TextMorphProps } from "./text-morph";

  /** Text that turns into the next text: letters in both slide to their new place, the others fade in and out. */
  let { ref = $bindable(null), text, as: Tag = "span", class: className, ...rest }: WithRef<TextMorphProps> = $props();

  const calm = useCalm();
  /** Each letter with a key that says which one it is of its kind, so that the same letters stay the same. */
  const letters = $derived.by(() => {
    const count: Record<string, number> = {};
    return [...text].map((letter) => {
      count[letter] = (count[letter] ?? 0) + 1;
      return { letter, key: `${letter}${count[letter]}` };
    });
  });
  const time = (duration: number) => (calm.current ? 0 : duration);
</script>

<svelte:element this={Tag} bind:this={ref} data-slot="text-morph" class={cn(className)} {...rest}>
  <span class="sr-only">{text}</span>
  <span aria-hidden="true" class="relative inline-block whitespace-pre">
    {#each letters as { letter, key } (key)}<span
        animate:flip={{ duration: time(360), easing: backOut }}
        in:scale={{ start: 0.6, duration: time(240) }}
        out:scale={{ start: 0.6, duration: time(120) }}
        class="inline-block"
      >
        {letter}
      </span>{/each}
  </span>
</svelte:element>
