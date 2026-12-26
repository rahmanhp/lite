import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "Questions and answers",
  items: [
    { question: "Can I use Lite for free?", answer: "Yes. Lite is free for personal and commercial work." },
    { question: "Does it work with my framework?", answer: "The tokens are plain CSS variables, so they work anywhere. The components are made for React, Vue, Svelte, Astro and Angular." },
    { question: "How do I update?", answer: "Read what changed in the changelog, then run the command for your package manager." },
    { question: "Can I change the colors?", answer: "Yes. Change the tokens once, and every component follows in Light and Dark." },
    { question: "Where do I report a problem?", answer: "Open an issue in the repo with the steps that lead to it and what you expected." },
  ],
  more: "Still have a question?",
  contact: "Contact us",
} as const;

/** Questions people ask before they sign up, folded so the list stays short, with a way to ask the rest. */
export function Faq() {
  return (
    <section aria-label={content.title} className="w-full max-w-160">
      <h2 className="text-center text-h3 font-semibold">{content.title}</h2>
      <Accordion type="single" collapsible defaultValue="0" className="mt-6">
        {content.items.map((item, i) => (
          <AccordionItem key={item.question} value={String(i)}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-6 text-center text-small text-fg-muted">
        {content.more} <Link href="#">{content.contact}</Link>
      </p>
    </section>
  );
}
