<script lang="ts">
  import { DonutChart } from "@/components/ui/donut-chart";
</script>

<DonutChart
  title="Traffic sources"
  centerLabel="Visits"
  data={[
    { label: "Search", value: 4820 },
    { label: "Direct", value: 2640 },
  ]}
/>
