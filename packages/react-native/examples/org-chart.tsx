import { OrgChart } from "@/components/ui/org-chart";

<OrgChart
  root={{
    id: "ratna",
    name: "Ratna Dewanti",
    detail: "Chief executive",
    reports: [{ id: "budi", name: "Budi Santoso", detail: "Head of engineering" }],
  }}
/>
