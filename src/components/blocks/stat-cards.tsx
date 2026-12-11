import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { blocks } from "@/content/blocks";

const t = blocks.stats;

/** Four key numbers, each with its change: one column on phones, two on tablets, four on wide screens. */
export function StatCards() {
  return (
    <section aria-label={t.label} className="w-full @container">
      <dl className="grid gap-4 grid-cols-2 @sm:grid-cols-4">
        {t.items.map((item) => (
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
