<script lang="ts">
  import { cn } from "@/lib/cn";
  import { fieldText } from "../input-utils";

  /** The name of a file as a field: Enter or leaving it saves, Escape puts the old name back. */
  let { name, label, onDone }: { name: string; label: string; onDone: (name: string | null) => void } = $props();

  let field = $state<HTMLInputElement | null>(null);
  let done = false;
  $effect(() => {
    // After the menu has closed. The part before the dot is selected, because the end says what kind of file it is.
    const timer = setTimeout(() => {
      field?.focus();
      const dot = name.lastIndexOf(".");
      field?.setSelectionRange(0, dot > 0 ? dot : name.length);
    });
    return () => clearTimeout(timer);
  });
  const finish = (next: string | null) => {
    if (done) return;
    done = true;
    onDone(next);
  };
</script>

<span class="flex h-7 w-full items-center rounded-sm border border-link bg-bg px-1.5 ring-1 ring-link">
  <input
    bind:this={field}
    aria-label={label}
    defaultValue={name}
    onblur={(event) => finish(event.currentTarget.value.trim())}
    onkeydown={(event) => {
      if (event.isComposing) return;
      if (event.key === "Enter") finish(event.currentTarget.value.trim());
      if (event.key === "Escape") finish(null);
    }}
    class={cn(fieldText, "text-small")}
  />
</span>
