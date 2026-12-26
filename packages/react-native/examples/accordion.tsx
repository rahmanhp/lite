import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Text } from "@/components/ui/text";

<Accordion collapsible>
  <AccordionItem value="free">
    <AccordionTrigger>Can I use Lite for free?</AccordionTrigger>
    <AccordionContent>
      <Text>Yes.</Text>
    </AccordionContent>
  </AccordionItem>
</Accordion>
