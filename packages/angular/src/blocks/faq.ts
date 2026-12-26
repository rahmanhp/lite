import { Component } from "@angular/core";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "Questions and answers",
  items: [
    { question: "Can I use Lite for free?", answer: "Yes. Lite is free for personal and commercial work." },
    {
      question: "Does it work with my framework?",
      answer:
        "The tokens are plain CSS variables, so they work anywhere. The components are made for React, Vue, Svelte, Astro and Angular.",
    },
    { question: "How do I update?", answer: "Read what changed in the changelog, then run the command for your package manager." },
    { question: "Can I change the colors?", answer: "Yes. Change the tokens once, and every component follows in Light and Dark." },
    { question: "Where do I report a problem?", answer: "Open an issue in the repo with the steps that lead to it and what you expected." },
  ],
  more: "Still have a question?",
  contact: "Contact us",
} as const;

@Component({
  selector: "app-faq",
  imports: [Accordion, AccordionContent, AccordionItem, AccordionTrigger, Link],
  host: { class: "contents" },
  template: `
    <section [attr.aria-label]="content.title" class="w-full max-w-160">
      <h2 class="text-center text-h3 font-semibold">{{ content.title }}</h2>
      <div liteAccordion type="single" collapsible value="0" class="mt-6">
        @for (item of content.items; track item.question; let i = $index) {
          <div liteAccordionItem [value]="String(i)">
            <h3 liteAccordionTrigger>{{ item.question }}</h3>
            <div liteAccordionContent>{{ item.answer }}</div>
          </div>
        }
      </div>
      <p class="mt-6 text-center text-small text-fg-muted">
        {{ content.more }}&ngsp;<a liteLink href="#">{{ content.contact }}</a>
      </p>
    </section>
  `,
})
export class Faq {
  protected readonly content = content;
  protected readonly String = String;
}
