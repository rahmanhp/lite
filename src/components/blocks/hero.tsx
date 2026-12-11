import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { blocks } from "@/content/blocks";

const t = blocks.hero;

/** One headline, one sentence, one primary action and a line of proof. */
export function Hero() {
  return (
    <section className="flex w-full flex-col items-center gap-5 px-6 py-12 text-center">
      <Badge variant="secondary" size="md">
        {t.badge}
      </Badge>
      <h2 className="max-w-160 text-h1 font-semibold text-balance">{t.title}</h2>
      <p className="max-w-130 text-body text-fg-muted">{t.lead}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg">{t.primary}</Button>
        <Button size="lg" variant="secondary">
          {t.secondary}
        </Button>
      </div>
      <p className="text-caption text-fg-muted">{t.note}</p>
    </section>
  );
}
