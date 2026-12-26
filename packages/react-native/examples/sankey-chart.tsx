import { SankeyChart } from "@/components/ui/sankey-chart";

<SankeyChart
  title="From visit to result"
  links={[
    { from: "Search", to: "Home", value: 420 },
    { from: "Home", to: "Sign-up", value: 240 },
    { from: "Home", to: "Left", value: 180 },
  ]}
/>
