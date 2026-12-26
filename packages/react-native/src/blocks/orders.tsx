import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type State = "way" | "delivered" | "returned";
/** Example content: replace it with your own. */
const content = {
  title: "Your orders",
  show: "Show orders",
  filters: { all: "All", way: "On the way", delivered: "Delivered" },
  states: { way: "On the way", delivered: "Delivered", returned: "Sent back" },
  number: (id: string) => `Order ${id}`,
  copy: "Order number",
  placed: "Placed",
  paid: "Paid with",
  to: "Sent to",
  track: "Track",
  again: "Buy again",
  back: "Send something back",
  invoice: "Invoice",
  nothing: "No orders here.",
  orders: [
    {
      id: "10482",
      state: "way",
      when: "Arrives Tuesday",
      placed: "24 December 2026",
      total: "$148.00",
      paid: "Visa ending in 4242",
      to: "Jl. Melati 12, Bandung",
      items: [
        ["Desk lamp", "2 × $39.00"],
        ["Wool rug, small", "$70.00"],
      ],
    },
    {
      id: "10391",
      state: "delivered",
      when: "Delivered on 11 December",
      placed: "8 December 2026",
      total: "$120.00",
      paid: "Bank transfer",
      to: "Jl. Melati 12, Bandung",
      items: [["Oak shelf", "$120.00"]],
    },
    {
      id: "10117",
      state: "returned",
      when: "Money sent on 25 November",
      placed: "14 November 2026",
      total: "$89.00",
      paid: "Visa ending in 4242",
      to: "Pick-up point, Dago",
      items: [["Floor lamp", "$89.00"]],
    },
  ] as { id: string; state: State; when: string; placed: string; total: string; paid: string; to: string; items: [string, string][] }[],
};
const TONES = { way: "default", delivered: "success", returned: "secondary" } as const;

/** Everything someone bought. Each order says where it is, and opens to its products and the next step. */
export function Orders() {
  const [show, setShow] = useState("all");
  const orders = content.orders.filter((order) => show === "all" || order.state === show);
  return (
    <Box w="100%" maxW={720} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <ToggleGroup size="sm" aria-label={content.show} value={show} onValueChange={(value) => value && setShow(value)}>
          {Object.entries(content.filters).map(([id, label]) => (
            <ToggleGroupItem key={id} value={id}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      {orders.length === 0 && (
        <Box radius="card" border px={4} py={10}>
          <Text align="center" variant="small" color="fgMuted">
            {content.nothing}
          </Text>
        </Box>
      )}
      <Accordion key={show} radius="card" border bg="bg" px={5} collapsible defaultValue={orders[0]?.id}>
        {orders.map((order) => (
          <AccordionItem key={order.id} value={order.id}>
            <AccordionTrigger>
              <Box row flex wrap align="center" gapX={3} gapY={1} pr={3}>
                <Box flex /* TODO(port): basis-45 */>
                  <Text align="left">{order.when}</Text>
                  <Text align="left" variant="caption" color="fgMuted">
                    {content.number(order.id)} · {order.total}
                  </Text>
                </Box>
                <Badge variant={TONES[order.state]} self="center">
                  {content.states[order.state]}
                </Badge>
              </Box>
            </AccordionTrigger>
            <AccordionContent>
              <Box gap={2} radius="md" bg="surface" p={4}>
                {order.items.map(([name, price]) => (
                  <Box key={name} row justify="between" gap={3}>
                    <Text variant="small">{name}</Text>
                    <Text variant="small" tabular>
                      {price}
                    </Text>
                  </Box>
                ))}
              </Box>
              <KeyValueList
                mt={2}
                items={[
                  { label: content.copy, value: order.id, copy: order.id },
                  { label: content.placed, value: order.placed },
                  { label: content.paid, value: order.paid },
                  { label: content.to, value: order.to },
                ]}
              />
              <Box row mt={3} wrap gap={2}>
                <Button size="sm">{order.state === "way" ? content.track : content.again}</Button>
                {order.state === "delivered" && (
                  <Button size="sm" variant="secondary">
                    {content.back}
                  </Button>
                )}
                <Button size="sm" variant="ghost">
                  {content.invoice}
                </Button>
              </Box>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Box>
  );
}
