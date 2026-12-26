<script lang="ts">
  import { MediaQuery } from "svelte/reactivity";
  import { MonitorStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { iconButtonVariants } from "../icon-button";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { LABELS, type Theme, type ThemeToggleProps } from "./theme-toggle";

  /**
   * Switches between Light and Dark. The segmented one also has System, which follows the device. Use it with `useTheme`,
   * or with a theme you keep yourself.
   */
  let {
    onValueChange,
    variant = "button",
    showLabels = false,
    size = "md",
    labels,
    class: className,
    value = $bindable(),
  }: ThemeToggleProps = $props();

  const setValue = (next: Theme) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const systemDark = new MediaQuery("(prefers-color-scheme: dark)", false);
  const dark = $derived(value === "system" ? systemDark.current : value === "dark");
  const icon = "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-(--duration-spring-snappy) ease-spring-snappy";
  const away = "scale-50 opacity-0";
</script>

{#if variant === "segmented"}
  {@const options = [
    ["light", SunStrokeIcon],
    ["dark", MoonStrokeIcon],
    ["system", MonitorStrokeIcon],
  ] as const}
  <ToggleGroup
    type="single"
    {size}
    aria-label={l.theme}
    {value}
    onValueChange={(next) => next && setValue(next as Theme)}
    class={className}
  >
    {#each options as [theme, Icon] (theme)}
      <ToggleGroupItem value={theme} aria-label={showLabels ? undefined : l[theme]}>
        <Icon aria-hidden="true" />
        {#if showLabels}
          {l[theme]}
        {/if}
      </ToggleGroupItem>
    {/each}
  </ToggleGroup>
{:else}
  <button
    type="button"
    data-slot="theme-toggle"
    aria-label={dark ? l.toLight : l.toDark}
    onclick={() => setValue(dark ? "light" : "dark")}
    class={cn(iconButtonVariants({ variant: "ghost", size }), className)}
  >
    <span aria-hidden="true" class="grid">
      <SunStrokeIcon class={cn(icon, !dark && `rotate-90 ${away}`)} />
      <MoonStrokeIcon class={cn(icon, dark && `-rotate-90 ${away}`)} />
    </span>
  </button>
{/if}
