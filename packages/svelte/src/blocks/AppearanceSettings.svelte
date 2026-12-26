<script lang="ts">
  import { Card } from "@/components/ui/card";
  import { Label } from "@/components/ui/label";
  import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
  import { Switch } from "@/components/ui/switch";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
  import { cn } from "@/lib/cn";
  import { content, type Size, SIZE } from "./appearance-settings";
  import ThemePicture from "./AppearanceSettingsThemePicture.svelte";

  /** Theme, text size and density, with a preview that follows each choice before it is used. */

  let size = $state<Size>("default");
  let compact = $state(false);
</script>

<Card class="w-full max-w-160 gap-6 p-4 @container sm:p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <div class="flex flex-col gap-2">
    <p id="appearance-theme" class="text-small font-medium">{content.theme}</p>
    <RadioGroup defaultValue="system" aria-labelledby="appearance-theme" class="grid-cols-1 @min-[24rem]:grid-cols-3">
      {#each Object.entries(content.themes) as [value, label] (value)}
        <Label
          for={`appearance-${value}`}
          class="flex cursor-pointer flex-col items-stretch gap-3 rounded-lg border border-line p-2 font-regular transition-colors hover:bg-muted has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-primary"
        >
          <ThemePicture theme={value} />
          <span class="flex items-center gap-2 px-1 pb-1">
            <RadioGroupItem id={`appearance-${value}`} {value} />
            {label}
          </span>
        </Label>
      {/each}
    </RadioGroup>
  </div>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p id="appearance-size" class="text-small font-medium">{content.size}</p>
    <ToggleGroup
      type="single"
      size="sm"
      value={size}
      onValueChange={(value) => value && (size = value as Size)}
      aria-labelledby="appearance-size"
    >
      {#each Object.entries(content.sizes) as [value, label] (value)}
        <ToggleGroupItem {value}>
          {label}
        </ToggleGroupItem>
      {/each}
    </ToggleGroup>
  </div>
  <div class="flex items-center justify-between gap-4">
    <div>
      <Label for="appearance-compact">
        {content.density}
      </Label>
      <p id="appearance-compact-text" class="text-caption text-fg-muted">{content.densityText}</p>
    </div>
    <Switch bind:checked={compact} id="appearance-compact" aria-describedby="appearance-compact-text" />
  </div>
  <section aria-label={content.preview} class="overflow-hidden rounded-lg border border-line">
    <p class="border-b border-line bg-surface px-4 py-2 text-caption text-fg-muted">{content.preview}</p>
    <ul class={cn("divide-y divide-line", SIZE[size])}>
      {#each content.rows as row (row.title)}
        <li class={cn("flex justify-between gap-3 px-4 transition-[padding]", compact ? "py-1.5" : "py-3")}>
          <span class="font-medium">{row.title}</span>
          <span class="text-fg-muted">{row.text}</span>
        </li>
      {/each}
    </ul>
  </section>
</Card>
