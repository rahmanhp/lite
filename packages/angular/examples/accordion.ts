import { Component } from "@angular/core";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

@Component({
  selector: "app-example",
  imports: [Accordion, AccordionContent, AccordionItem, AccordionTrigger],
  template: `
    <div liteAccordion type="single" collapsible>
      <div liteAccordionItem value="free">
        <h3 liteAccordionTrigger>Can I use Lite for free?</h3>
        <div liteAccordionContent>Yes.</div>
      </div>
    </div>
  `,
})
export class Example {}
