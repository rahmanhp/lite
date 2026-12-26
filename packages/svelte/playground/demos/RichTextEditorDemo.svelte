<script lang="ts">
  import { RichTextEditor } from "@/components/ui/rich-text-editor";
  import { inputsDemo as c } from "@/content/inputs-demo";

  let { empty = false, disabled = false }: { empty?: boolean; disabled?: boolean } = $props();
</script>

<div class="w-full max-w-140 text-left">
  <RichTextEditor aria-label={c.editor.label} placeholder={c.editor.placeholder} defaultValue={empty ? "" : c.editor.html} {disabled} />
</div>
