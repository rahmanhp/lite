<script lang="ts">
  import { Label } from "@/components/ui/label";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { content } from "./notification-settings";

  let { id, label, value }: { id: string; label: string; value: string } = $props();
</script>

<div class="flex items-center gap-2">
  <Label for={id} class="font-regular text-fg-muted">
    {label}
  </Label>
  <Select defaultValue={value}>
    <SelectTrigger {id} class="w-28">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {#each content.hours as hour (hour)}
        <SelectItem value={hour}>
          {hour}
        </SelectItem>
      {/each}
    </SelectContent>
  </Select>
</div>
