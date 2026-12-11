import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  badge: "New: Lite Windows UI Kit",
  title: "Ship calm, clear products faster",
  lead: "Tokens, components and blocks that match in Figma and code.",
  primary: "Start free",
  secondary: "See components",
  note: "Free for personal and commercial work",
} as const;

/** One headline, one sentence, one primary action and a line of proof. */
export function Hero() {
  return (
    <section className="flex w-full flex-col items-center gap-5 px-6 py-12 text-center">
      <Badge variant="secondary" size="md">
        {content.badge}
      </Badge>
      <h2 className="max-w-160 text-h1 font-semibold text-balance">{content.title}</h2>
      <p className="max-w-130 text-body text-fg-muted">{content.lead}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg">{content.primary}</Button>
        <Button size="lg" variant="secondary">
          {content.secondary}
        </Button>
      </div>
      <p className="text-caption text-fg-muted">{content.note}</p>
    </section>
  );
}
