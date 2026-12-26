<script lang="ts">
  import { CancelStrokeIcon, FileStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { FileUploadItemProps } from "./file-upload";

  /** One file: icon, name and size, a 4px progress bar while uploading, and a remove button. */
  let {
    ref = $bindable(null),
    name,
    detail,
    progress,
    onRemove,
    removeLabel,
    class: className,
    ...rest
  }: WithRef<FileUploadItemProps, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="file-upload-item"
  class={cn("flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5", className)}
  {...rest}
>
  <FileStrokeIcon aria-hidden="true" class="size-4.5 shrink-0 text-fg-muted" />
  <div class="flex min-w-0 flex-1 flex-col gap-1.5">
    <p class="truncate text-caption font-medium text-fg">
      {name}{#if detail}
        <span class="font-regular text-fg-muted">{" "}· {detail}</span>
      {/if}
    </p>
    {#if progress !== undefined}
      <div
        role="progressbar"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        class="h-1 overflow-hidden rounded-full bg-muted"
      >
        <div class="h-full rounded-full bg-primary" style:width={`${progress}%`}></div>
      </div>
    {/if}
  </div>
  {#if onRemove}
    <button
      type="button"
      aria-label={removeLabel}
      onclick={onRemove}
      class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg"
    >
      <CancelStrokeIcon aria-hidden="true" class="size-4" />
    </button>
  {/if}
</div>
