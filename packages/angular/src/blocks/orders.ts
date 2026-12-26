import { Component, computed, signal } from "@angular/core";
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
@Component({
  selector: "app-orders",
  imports: [Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Button, KeyValueList, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-180 flex-col gap-4 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.show"
          [value]="show()"
          (valueChange)="$event ? show.set($any($event)) : null"
        >
          @for (item of Object.entries(content.filters); track item[0]) {
            @let id = item[0]; @let label = item[1];
            <button liteToggleGroupItem [value]="id">{{ label }}</button>
          }
        </div>
      </div>
      @if (orders().length === 0) {
        <p class="rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{{ content.nothing }}</p>
      }
      @for (key of [show()]; track "" + key) {
        <div liteAccordion type="single" collapsible [value]="orders()[0]?.id" class="rounded-lg border border-line bg-bg px-5">
          @for (order of orders(); track order.id) {
            <div liteAccordionItem [value]="order.id" class="last:border-b-0">
              <h3 liteAccordionTrigger>
                <span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 pr-3 text-left">
                  <span class="min-w-0 flex-1 basis-45">
                    <span class="block">{{ order.when }}</span>
                    <span class="block text-caption font-regular text-fg-muted">{{ content.number(order.id) }} · {{ order.total }}</span>
                  </span>
                  <span liteBadge [variant]="TONES[order.state]">{{ content.states[order.state] }}</span>
                </span>
              </h3>
              <div liteAccordionContent>
                <ul class="flex flex-col gap-2 rounded-md bg-surface p-4 text-small text-fg">
                  @for (item of order.items; track item[0]) {
                    @let name = item[0]; @let price = item[1];
                    <li class="flex justify-between gap-3">
                      <span>{{ name }}</span>
                      <span class="tabular-nums">{{ price }}</span>
                    </li>
                  }
                </ul>
                <div
                  liteKeyValueList
                  class="mt-2"
                  [items]="[
                    { label: content.copy, value: order.id, copy: order.id },
                    { label: content.placed, value: order.placed },
                    { label: content.paid, value: order.paid },
                    { label: content.to, value: order.to },
                  ]"
                ></div>
                <div class="mt-3 flex flex-wrap gap-2">
                  <button liteButton size="sm">{{ order.state === "way" ? content.track : content.again }}</button>
                  @if (order.state === "delivered") {
                    <button liteButton size="sm" variant="secondary">{{ content.back }}</button>
                  }
                  <button liteButton size="sm" variant="ghost">{{ content.invoice }}</button>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class Orders {
  protected readonly show = signal("all");
  protected readonly orders = computed(() => content.orders.filter((order) => this.show() === "all" || order.state === this.show()));
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly TONES = TONES;
}
