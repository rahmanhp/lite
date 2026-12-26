<script lang="ts">
  import { PeoplePicker } from "@/components/ui/people-picker";
</script>

<PeoplePicker bind:value={invited} aria-label="Invite" people={[{ id: "ayu", name: "Ayu Pratama", detail: "Design" }]} />
