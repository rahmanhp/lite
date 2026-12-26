<script lang="ts">
  import { cn } from "@/lib/cn";
  import { useInView } from "../effect-utils";
  import { type BlurFadeProps, FROM } from "./blur-fade";

  /** Brings its content in once it is on the screen: from soft and see-through to sharp. */
  let { delay = 0, direction = "up", repeat = false, class: className, style, children, ...rest }: BlurFadeProps = $props();

  let ref = $state<HTMLDivElement | null>(null);
  const seen = useInView(
    () => ref,
    () => !repeat,
  );
</script>

<div
  bind:this={ref}
  data-slot="blur-fade"
  data-shown={seen.current || undefined}
  class={cn(
    "transition-[opacity,translate,filter] duration-(--duration-spring-gentle) ease-out",
    // Without JavaScript nothing would ever bring it in.
    "[@media(scripting:none)]:translate-none [@media(scripting:none)]:opacity-100 [@media(scripting:none)]:blur-none",
    // The keyboard can get here before the page has scrolled.
    "focus-within:translate-none focus-within:opacity-100 focus-within:blur-none",
    !seen.current && ["opacity-0 blur-[0.375rem]", FROM[direction]],
    className,
  )}
  style:transition-delay={seen.current ? `${delay}ms` : undefined}
  {style}
  {...rest}
>
  {@render children?.()}
</div>
