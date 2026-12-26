<script lang="ts">
  import { InlineEdit } from "@/components/ui/inline-edit";
  import { inputsDemo as c } from "@/content/inputs-demo";

  /** `failing` answers with an error, to show what happens to the text then. */
  let { failing = false, class: className }: { failing?: boolean; class?: string } = $props();
</script>

<InlineEdit
  label={failing ? c.inlineEdit.failing : c.inlineEdit.label}
  defaultValue={failing ? c.inlineEdit.failingValue : c.inlineEdit.value}
  placeholder={c.inlineEdit.placeholder}
  required
  onSave={() => new Promise<void>((done, fail) => setTimeout(() => (failing ? fail(new Error("demo")) : done()), 700))}
  class={className}
/>
