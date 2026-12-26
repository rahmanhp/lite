import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Box } from "@/components/ui/box";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Questions and answers",
  items: [
    { question: "Can I use Lite for free?", answer: "Yes. Lite is free for personal and commercial work." },
    {
      question: "Does it work with my framework?",
      answer: "The tokens are plain CSS variables, so they work anywhere. The components are made for React and Vue.",
    },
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
    <Box w="100%" maxW={640} aria-label={content.title}>
      <Text align="center" variant="h3">
        {content.title}
      </Text>
      <Accordion mt={6} collapsible defaultValue="0">
        {content.items.map((item, i) => (
          <AccordionItem key={item.question} value={String(i)}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>
              <Text>{item.answer}</Text>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Text align="center" variant="small" color="fgMuted" style={{ marginTop: 24 }}>
        {content.more} <Link>{content.contact}</Link>
      </Text>
    </Box>
  );
}
