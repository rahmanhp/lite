<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { ArrowRightStrokeIcon, HeartSolidIcon, HeartStrokeIcon, PlusStrokeIcon, StarStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
  import { IconButton } from "@/components/ui/icon-button";
  import { Link } from "@/components/ui/link";
  import { Toggle } from "@/components/ui/toggle";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
  import { preview as copy } from "@/content/preview";

  const SIZES = ["sm", "md", "lg"] as const;

  const s = copy.sections;

  /** Wave 1 (C1 Actions): Button, Icon Button, Link, Toggle, Toggle Group, Button Group. */
</script>

<PreviewSection id="button" title={s.button.title}>
  {#each ["primary", "secondary", "ghost", "danger"] as const as variant (variant)}
    <PreviewRow label={s.button.variants[variant]}>
      {#each SIZES as size (size)}
        <Button {variant} {size}>
          {s.button.label}
        </Button>
      {/each}
      <Button {variant}>
        <PlusStrokeIcon />
        {s.button.withIcon}
      </Button>
      <Button {variant} disabled>
        {copy.states.disabled}
      </Button>
    </PreviewRow>
  {/each}
  <PreviewRow label="asChild">
    <Button variant="secondary">
      {#snippet child({ props })}
        <a {...props} href="/">
          {s.button.asLink}
          <ArrowRightStrokeIcon />
        </a>
      {/snippet}
    </Button>
  </PreviewRow>
</PreviewSection>
<PreviewSection id="icon-button" title={s.iconButton.title}>
  {#each ["primary", "secondary", "ghost"] as const as variant (variant)}
    <PreviewRow label={s.iconButton.variants[variant]}>
      {#each SIZES as size (size)}
        <IconButton {variant} {size} aria-label={s.iconButton.label}>
          <StarStrokeIcon />
        </IconButton>
      {/each}
      <IconButton {variant} aria-label={s.iconButton.label} disabled>
        <StarStrokeIcon />
      </IconButton>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="link" title={s.link.title}>
  {#each ["default", "muted"] as const as tone (tone)}
    <PreviewRow label={s.link.tones[tone]}>
      <Link {tone}>
        {#snippet child({ props })}
          <a {...props} href="/">
            {s.link.label}
          </a>
        {/snippet}
      </Link>
      <Link {tone}>
        {#snippet child({ props })}
          <a {...props} href="/">
            {s.link.label}
            <ArrowRightStrokeIcon />
          </a>
        {/snippet}
      </Link>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="toggle" title={s.toggle.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <Toggle {size}>
        <HeartStrokeIcon />
        {s.toggle.label}
      </Toggle>
      <Toggle {size} defaultPressed>
        <HeartSolidIcon />
        {s.toggle.label}
      </Toggle>
      <Toggle {size} disabled>
        <HeartStrokeIcon />
        {copy.states.disabled}
      </Toggle>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="toggle-group" title={s.toggleGroup.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <ToggleGroup type="single" {size} defaultValue="list" aria-label={s.toggleGroup.label}>
        {#each ["list", "board", "calendar"] as const as value (value)}
          <ToggleGroupItem {value}>
            {s.toggleGroup.options[value]}
          </ToggleGroupItem>
        {/each}
      </ToggleGroup>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="button-group" title={s.buttonGroup.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <ButtonGroup {size} aria-label={s.buttonGroup.label}>
        {#each ["day", "week", "month"] as const as value (value)}
          <ButtonGroupItem aria-pressed={value === "week"}>
            {s.buttonGroup.options[value]}
          </ButtonGroupItem>
        {/each}
      </ButtonGroup>
    </PreviewRow>
  {/each}
</PreviewSection>
