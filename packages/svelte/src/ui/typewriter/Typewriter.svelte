<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useCalm, useInView } from "../effect-utils";
  import type { TypewriterProps } from "./typewriter";

  /** Words that are typed and erased, one after the other. Screen readers hear all of them once, as a list. */
  let {
    ref = $bindable(null),
    words,
    speed = 70,
    pause = 1800,
    loop = true,
    hideCursor = false,
    class: className,
    ...rest
  }: WithRef<TypewriterProps, "span"> = $props();

  const seen = useInView(
    () => ref,
    () => false,
  );
  const calm = useCalm();
  let word = $state(0);
  let length = $state(0);
  let erasing = $state(false);
  const text = $derived(words[word % words.length] ?? "");
  const last = $derived(!loop && word >= words.length - 1);
  const full = $derived(length >= text.length);
  const ended = $derived(full && !erasing && (last || words.length < 2));

  $effect(() => {
    if (!seen.current || calm.current || ended) return;
    // The place it is at now: each step sets a new timer.
    void [word, length];
    const step = () => {
      if (!erasing && !full) length += 1;
      else if (length > 0) {
        erasing = true;
        length -= 1;
      } else {
        word = (word + 1) % words.length;
        erasing = false;
      }
    };
    const timer = setTimeout(step, erasing ? speed / 2 : full ? pause : speed);
    return () => clearTimeout(timer);
  });
</script>

<span bind:this={ref} data-slot="typewriter" class={cn(className)} {...rest}>
  <span class="sr-only">{words.join(", ")}</span>
  <!-- The last sign keeps the height of the line while nothing is typed. -->
  <span aria-hidden="true">
    {calm.current ? words[0] : text.slice(0, length)}{#if !hideCursor}<span
        class={cn("ml-[0.06em] inline-block h-[1.05em] w-[0.08em] min-w-px translate-y-[0.18em] bg-link", full && "animate-blink")}
      ></span>{/if}{"\u200b"}
  </span>
</span>
