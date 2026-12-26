<script lang="ts">
  import { ActionBar } from "@/components/ui/action-bar";
  import { Button } from "@/components/ui/button";
</script>

<ActionBar count={selected.length} onClear={() => (selected = [])}>
  <Button variant="ghost" size="sm" onclick={archive}>Archive</Button>
</ActionBar>
