import { FunnelChart } from "@/components/ui/funnel-chart";

<FunnelChart
  title="Checkout"
  data={[
    { label: "Cart", value: 4200 },
    { label: "Payment", value: 2310 },
    { label: "Order", value: 1890 },
  ]}
/>
