<script lang="ts">
  import { UploadStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { FileUploadProps } from "./file-upload";

  /**
   * Figma `Web / File Upload`: a dashed-feel drop area (`line-strong` border, radius lg) that also opens the file
   * picker; Drag over turns `primary-subtle` with a `link` border. Uses a real file input, so it works by keyboard.
   */
  let {
    ref = $bindable(null),
    title,
    hint,
    onFiles,
    class: className,
    disabled,
    id,
    children,
    ...rest
  }: WithRef<FileUploadProps, "input"> = $props();

  const autoId = $props.id();
  const inputId = $derived(id ?? autoId);
  let dragging = $state(false);
</script>

<div data-slot="file-upload" class={cn("flex w-full flex-col gap-2", className)}>
  <label
    for={inputId}
    data-dragging={dragging || undefined}
    ondragover={(event) => {
      event.preventDefault();
      if (!disabled) dragging = true;
    }}
    ondragleave={() => (dragging = false)}
    ondrop={(event) => {
      event.preventDefault();
      dragging = false;
      if (!disabled) onFiles?.(Array.from(event.dataTransfer?.files ?? []));
    }}
    class={cn(
      "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-line-strong bg-bg px-6 py-7 text-center transition-colors hover:bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring data-[dragging]:border-link data-[dragging]:bg-primary-subtle",
      disabled && "pointer-events-none opacity-50",
    )}
  >
    <span aria-hidden="true" class="flex size-10 items-center justify-center rounded-full bg-muted text-fg">
      <UploadStrokeIcon class="size-5" />
    </span>
    <span class="text-small font-medium text-fg"><Render node={title} /></span>
    {#if hint}
      <span class="text-caption text-fg-muted"><Render node={hint} /></span>
    {/if}
    <input
      bind:this={ref}
      id={inputId}
      type="file"
      {disabled}
      class="sr-only"
      onchange={(event) => {
        onFiles?.(Array.from(event.currentTarget.files ?? []));
        event.currentTarget.value = "";
      }}
      {...rest}
    />
  </label>
  {@render children?.()}
</div>
