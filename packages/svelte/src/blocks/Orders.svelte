<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { KeyValueList } from "@/components/ui/key-value-list";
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

  let show = $state("all");
  const orders = $derived(content.orders.filter((order) => show === "all" || order.state === show));
</script>

<div class="flex w-full max-w-180 flex-col gap-4 @container">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <ToggleGroup type="single" size="sm" aria-label={content.show} value={show} onValueChange={(value) => value && (show = value)}>
      {#each Object.entries(content.filters) as [id, label] (id)}
        <ToggleGroupItem value={id}>
          {label}
        </ToggleGroupItem>
      {/each}
    </ToggleGroup>
  </div>
  {#if orders.length === 0}
    <p class="rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{content.nothing}</p>
  {/if}
  {#key show}
    <Accordion type="single" collapsible defaultValue={orders[0]?.id} class="rounded-lg border border-line bg-bg px-5">
      {#each orders as order (order.id)}
        <AccordionItem value={order.id} class="last:border-b-0">
          <AccordionTrigger>
            <span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 pr-3 text-left">
              <span class="min-w-0 flex-1 basis-45">
                <span class="block">{order.when}</span>
                <span class="block text-caption font-regular text-fg-muted">{content.number(order.id)} · {order.total}</span>
              </span>
              <Badge variant={TONES[order.state]}>
                {content.states[order.state]}
              </Badge>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul class="flex flex-col gap-2 rounded-md bg-surface p-4 text-small text-fg">
              {#each order.items as [name, price] (name)}
                <li class="flex justify-between gap-3">
                  <span>{name}</span>
                  <span class="tabular-nums">{price}</span>
                </li>
              {/each}
            </ul>
            <KeyValueList
              class="mt-2"
              items={[
                { label: content.copy, value: order.id, copy: order.id },
                { label: content.placed, value: order.placed },
                { label: content.paid, value: order.paid },
                { label: content.to, value: order.to },
              ]}
            />
            <div class="mt-3 flex flex-wrap gap-2">
              <Button size="sm">
                {order.state === "way" ? content.track : content.again}
              </Button>
              {#if order.state === "delivered"}
                <Button size="sm" variant="secondary">
                  {content.back}
                </Button>
              {/if}
              <Button size="sm" variant="ghost">
                {content.invoice}
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      {/each}
    </Accordion>
  {/key}
</div>
