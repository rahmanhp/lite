import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  label: "Key numbers",
  items: [
    { label: "Visitors", value: "24,580", change: "+12.4%", up: true },
    { label: "Sign-ups", value: "1,204", change: "+8.1%", up: true },
    { label: "Conversion", value: "4.9%", change: "−0.6%", up: false },
    { label: "Revenue", value: "$18,240", change: "+21.0%", up: true },
  ],
} as const;

/** Four key numbers, each with its change: one column on phones, two on tablets, four on wide screens. */
export function StatCards() {
  return (
    <section aria-label={content.label} className="w-full @container">
      <dl className="grid gap-4 grid-cols-2 @sm:grid-cols-4">
        {content.items.map((item) => (
          <Card key={item.label} className="gap-2">
            <dt className="text-small text-fg-muted">{item.label}</dt>
            <dd className="flex flex-col items-start gap-2">
              <span className="text-h3 font-semibold">{item.value}</span>
              <Badge variant={item.up ? "success" : "danger"}>{item.change}</Badge>
            </dd>
          </Card>
        ))}
      </dl>
    </section>
  );
}
