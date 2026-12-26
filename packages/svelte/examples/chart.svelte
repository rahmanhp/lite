<script lang="ts">
  import { Chart } from "@/components/ui/chart";
</script>

<Chart
  type="bar"
  title="Visitors"
  series="This year"
  data={[
    { label: "Jan", value: 42 },
    { label: "Feb", value: 58 },
  ]}
/>
