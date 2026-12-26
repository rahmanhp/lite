<script lang="ts">
  import { Plan } from "@/components/ui/plan";
</script>

<Plan
  title="Add a dark theme"
  steps={[{ id: "tokens", title: "Add dark values to the color tokens", details: "tokens/color.json" }]}
  onStart={start}
  onEdit={edit}
/>
