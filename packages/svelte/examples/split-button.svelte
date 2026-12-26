<script lang="ts">
  import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
  import { SplitButton } from "@/components/ui/split-button";
</script>

<SplitButton onclick={save}>
  {#snippet menu()}
    <DropdownMenuItem onSelect={saveCopy}>Save as a copy</DropdownMenuItem>
  {/snippet}
  Save
</SplitButton>
