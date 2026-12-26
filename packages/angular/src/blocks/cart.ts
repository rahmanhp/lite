import { Component, computed, signal } from "@angular/core";
import { coffeeStrokeIcon, lampStrokeIcon, notebookStrokeIcon, shoppingCartStrokeIcon, trashStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";

/** Example content: replace it with your own. */
const content = {
  title: "Your cart",
  items: "Products",
  amount: (name: string) => `Amount of ${name}`,
  less: "One less",
  more: "One more",
  each: "each",
  remove: (name: string) => `Remove ${name}`,
  removed: (name: string) => `${name} was removed.`,
  undo: "Undo",
  summary: "Summary",
  subtotal: "Products",
  delivery: "Delivery",
  free: "Free",
  freeFrom: (amount: string) => `${amount} more and delivery is free`,
  discount: "Discount",
  total: "Total",
  code: "Discount code",
  codePlaceholder: "Try DESK10",
  apply: "Apply",
  wrong: "This code does not work. Check the spelling.",
  checkout: "Go to checkout",
  empty: "Your cart is empty",
  emptyText: "Products you add will wait for you here.",
  shop: "Back to the shop",
  codes: { DESK10: 0.1 } as Record<string, number>,
  deliveryPrice: 8,
  freeAbove: 120,
  products: [
    { id: "lamp", name: "Desk lamp", detail: "Black", price: 48, amount: 1 },
    { id: "mug", name: "Stone mug", detail: "Sand, 300 ml", price: 18, amount: 2 },
    { id: "notebook", name: "Dotted notebook", detail: "A5, 160 pages", price: 12, amount: 1 },
  ],
};

/** Use your own pictures here. */
const PICTURES: Record<string, Content> = {
  lamp: { icon: lampStrokeIcon },
  mug: { icon: coffeeStrokeIcon },
  notebook: { icon: notebookStrokeIcon },
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const row = "flex items-center justify-between gap-3";

type CartItem = (typeof content.products)[number];

/** A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is. */
@Component({
  selector: "app-cart",
  imports: [Button, Icon, IconButton, Input, Label, NumberInput, Render],
  host: { class: "contents" },
  template: `
    @let removed = this.removed();
    <div class="w-full max-w-240 @container">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      @if (removed) {
        <p role="status" class="mt-3 flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-4 text-small">
          {{ content.removed(removed.item.name) }}&ngsp;<button liteButton size="sm" variant="ghost" (click)="onButtonClick()">
            {{ content.undo }}
          </button>
        </p>
      }
      @if (items().length === 0) {
        <div class="mt-4 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-14 text-center">
          <svg [liteIcon]="shoppingCartStrokeIcon" class="mb-2 size-8 text-fg-muted"></svg>
          <p class="text-small font-semibold">{{ content.empty }}</p>
          <p class="text-small text-fg-muted">{{ content.emptyText }}</p>
          <a liteButton size="sm" class="mt-4" href="#">{{ content.shop }}</a>
        </div>
      } @else {
        <div class="mt-4 grid items-start gap-6 @md:grid-cols-[1fr_18rem]">
          <ul [attr.aria-label]="content.items" class="divide-y divide-line border-y border-line">
            @for (item of items(); track item.id; let index = $index) {
              <li class="flex gap-4 py-4">
                <span
                  aria-hidden="true"
                  class="flex size-20 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-8"
                >
                  <ng-container *liteRender="PICTURES[item.id]; let text">{{ text }}</ng-container>
                </span>
                <div class="flex min-w-0 flex-1 flex-col gap-3">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <h3 class="text-small font-semibold">{{ item.name }}</h3>
                      <p class="text-caption text-fg-muted">{{ item.detail }} · {{ money.format(item.price) }}&ngsp;{{ content.each }}</p>
                    </div>
                    <p class="text-small font-semibold tabular-nums">{{ money.format(item.price * item.amount) }}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <div
                      liteNumberInput
                      size="sm"
                      class="w-28"
                      [aria-label]="content.amount(item.name)"
                      [labels]="{ decrease: content.less + ': ' + item.name, increase: content.more + ': ' + item.name }"
                      [min]="1"
                      [max]="20"
                      [value]="item.amount"
                      (valueChange)="$event ? items.set(items().map((other) => (other.id === item.id ? { ...other, amount: $event } : other))) : null"
                    ></div>
                    <button
                      liteIconButton
                      size="sm"
                      [aria-label]="content.remove(item.name)"
                      (click)="items.set(items().filter((other) => other.id !== item.id)); this.removed.set({ item: item, index: index })"
                    >
                      <svg [liteIcon]="trashStrokeIcon"></svg>
                    </button>
                  </div>
                </div>
              </li>
            }
          </ul>
          <section aria-labelledby="cart-summary" class="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
            <h3 id="cart-summary" class="text-small font-semibold">{{ content.summary }}</h3>
            <dl class="flex flex-col gap-2 text-small">
              <div [class]="row">
                <dt class="text-fg-muted">{{ content.subtotal }}</dt>
                <dd class="tabular-nums">{{ money.format(subtotal()) }}</dd>
              </div>
              @if (discount() > 0) {
                <div [class]="row">
                  <dt class="text-fg-muted">{{ content.discount }}</dt>
                  <dd class="text-success tabular-nums">−{{ money.format(discount()) }}</dd>
                </div>
              }
              <div [class]="row">
                <dt class="text-fg-muted">{{ content.delivery }}</dt>
                <dd class="tabular-nums">{{ delivery() ? money.format(delivery()) : content.free }}</dd>
              </div>
              <div [class]="row + ' border-t border-line pt-3 text-body font-semibold'">
                <dt>{{ content.total }}</dt>
                <dd aria-live="polite" class="tabular-nums">{{ money.format(subtotal() - discount() + delivery()) }}</dd>
              </div>
            </dl>
            @if (delivery() > 0) {
              <p class="text-caption text-fg-muted">{{ content.freeFrom(money.format(content.freeAbove - subtotal())) }}</p>
            }
            <form class="flex flex-col gap-1.5" (submit)="onFormSubmit($event)">
              <label liteLabel for="cart-code">{{ content.code }}</label>
              <div class="flex gap-2">
                <input
                  liteInput
                  id="cart-code"
                  name="code"
                  autocomplete="off"
                  required
                  [attr.placeholder]="content.codePlaceholder"
                  [aria-invalid]="wrong() || undefined"
                  aria-describedby="cart-code-message"
                  (input)="wrong.set(false)"
                />
                <button liteButton type="submit" variant="secondary">{{ content.apply }}</button>
              </div>
              <p id="cart-code-message" role="alert" class="text-caption text-danger empty:hidden">{{ wrong() ? content.wrong : null }}</p>
            </form>
            <a liteButton href="#">{{ content.checkout }}</a>
          </section>
        </div>
      }
    </div>
  `,
})
export class Cart {
  protected readonly items = signal(content.products);
  protected readonly removed = signal<{ item: CartItem; index: number } | null>(null);
  protected readonly rate = signal(0);
  protected readonly wrong = signal(false);
  protected readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.price * item.amount, 0));
  protected readonly discount = computed(() => this.subtotal() * this.rate());
  protected readonly delivery = computed(() => (this.subtotal() >= content.freeAbove ? 0 : content.deliveryPrice));
  protected onButtonClick() {
    const removed = this.removed();
    if (!removed) return;
    const { item, index } = removed;
    this.items.set([...this.items().slice(0, index), item, ...this.items().slice(index)]);
    this.removed.set(null);
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget as HTMLFormElement).get("code"))
      .trim()
      .toUpperCase();
    this.rate.set(content.codes[code] ?? 0);
    this.wrong.set(!(code in content.codes));
  }
  protected readonly content = content;
  protected readonly shoppingCartStrokeIcon = shoppingCartStrokeIcon;
  protected readonly PICTURES = PICTURES;
  protected readonly money = money;
  protected readonly trashStrokeIcon = trashStrokeIcon;
  protected readonly row = row;
}
