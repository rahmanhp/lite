import { Plan } from "@/components/ui/plan";

<Plan
  title="Add a dark theme"
  steps={[{ id: "tokens", title: "Add dark values to the color tokens", details: "tokens/color.json" }]}
  onStart={start}
  onEdit={edit}
/>
