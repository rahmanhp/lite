import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  title: "Start your first project today",
  lead: "Free for small teams. No card needed, and you can leave with your data at any time.",
  primary: "Start free",
  secondary: "Talk to us",
} as const;

/** One last invitation at the end of a page: a line, a reason and two buttons on an inverse panel. */
export function CallToAction() {
  return (
    <section className="flex w-full flex-col items-center gap-4 rounded-xl bg-inverse px-6 py-14 text-center text-bg">
      <h2 className="max-w-130 text-h2 font-semibold text-balance">{content.title}</h2>
      <p className="max-w-120 text-body text-balance opacity-80">{content.lead}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button size="lg">{content.primary}</Button>
        <Button size="lg" variant="ghost" className="border border-current text-bg hover:bg-bg hover:text-fg">
          {content.secondary}
        </Button>
      </div>
    </section>
  );
}
