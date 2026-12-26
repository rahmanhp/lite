<script lang="ts">
  import { OrgChart } from "@/components/ui/org-chart";
</script>

<OrgChart
  root={{
    id: "ratna",
    name: "Ratna Dewanti",
    detail: "Chief executive",
    reports: [{ id: "budi", name: "Budi Santoso", detail: "Head of engineering" }],
  }}
/>
