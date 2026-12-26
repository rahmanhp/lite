<script lang="ts">
  import { ScatterChart } from "@/components/ui/scatter-chart";
</script>

<ScatterChart
  title="Price and rating"
  xLabel="Price"
  yLabel="Rating"
  series={[
    {
      name: "Headphones",
      points: [
        { x: 39, y: 3.4 },
        { x: 89, y: 4.1 },
      ],
    },
  ]}
/>
