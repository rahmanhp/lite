<script lang="ts">
  import { InlineEdit } from "@/components/ui/inline-edit";
</script>

<InlineEdit label="Project name" value={name} onSave={(next) => rename(next)} class="text-h4" />
