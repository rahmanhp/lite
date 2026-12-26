<script lang="ts">
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
</script>

<Select defaultValue="system">
  <SelectTrigger aria-label="Theme">
    <SelectValue placeholder="Choose a theme" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="light">Light</SelectItem>
    <SelectItem value="dark">Dark</SelectItem>
  </SelectContent>
</Select>
