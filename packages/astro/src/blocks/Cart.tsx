/** @jsxImportSource preact */
import { coffeeStrokeIcon, lampStrokeIcon, notebookStrokeIcon, shoppingCartStrokeIcon, trashStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { NumberInput } from "@/components/ui/number-input/preact";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";

const LampStrokeIcon = createIcon(lampStrokeIcon);
const CoffeeStrokeIcon = createIcon(coffeeStrokeIcon);
const NotebookStrokeIcon = createIcon(notebookStrokeIcon);
const ShoppingCartStrokeIcon = createIcon(shoppingCartStrokeIcon);
const TrashStrokeIcon = createIcon(trashStrokeIcon);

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
const PICTURES: Record<string, Content> = { lamp: <LampStrokeIcon />, mug: <CoffeeStrokeIcon />, notebook: <NotebookStrokeIcon /> };
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
/** A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is. */
export function Cart() {
  const [items, setItems] = useState(content.products);
  const [removed, setRemoved] = useState<{ item: (typeof items)[number]; index: number } | null>(null);
  const [rate, setRate] = useState(0);
  const [wrong, setWrong] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.amount, 0);
  const discount = subtotal * rate;
  const delivery = subtotal >= content.freeAbove ? 0 : content.deliveryPrice;
  const row = "flex items-center justify-between gap-3";
  return (
    <div className="w-full max-w-240 @container">
      <h2 className="text-h4 font-semibold">{content.title}</h2>
      {removed && (
        <p role="status" className="mt-3 flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-4 text-small">
          {content.removed(removed.item.name)}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setItems([...items.slice(0, removed.index), removed.item, ...items.slice(removed.index)]);
              setRemoved(null);
            }}
          >
            {content.undo}
          </Button>
        </p>
      )}
      {items.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-14 text-center">
          <ShoppingCartStrokeIcon aria-hidden="true" className="mb-2 size-8 text-fg-muted" />
          <p className="text-small font-semibold">{content.empty}</p>
          <p className="text-small text-fg-muted">{content.emptyText}</p>
          <Button size="sm" className="mt-4" asChild>
            <a href="#">{content.shop}</a>
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-6 @md:grid-cols-[1fr_18rem]">
          <ul aria-label={content.items} className="divide-y divide-line border-y border-line">
            {items.map((item, index) => (
              <li key={item.id} className="flex gap-4 py-4">
                <span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-8">
                  {PICTURES[item.id]}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-small font-semibold">{item.name}</h3>
                      <p className="text-caption text-fg-muted">
                        {item.detail} · {money.format(item.price)} {content.each}
                      </p>
                    </div>
                    <p className="text-small font-semibold tabular-nums">{money.format(item.price * item.amount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <NumberInput
                      size="sm"
                      className="w-28"
                      aria-label={content.amount(item.name)}
                      labels={{ decrease: `${content.less}: ${item.name}`, increase: `${content.more}: ${item.name}` }}
                      min={1}
                      max={20}
                      value={item.amount}
                      onValueChange={(amount) => amount && setItems(items.map((other) => (other.id === item.id ? { ...other, amount } : other)))}
                    />
                    <IconButton
                      size="sm"
                      aria-label={content.remove(item.name)}
                      onClick={() => {
                        setItems(items.filter((other) => other.id !== item.id));
                        setRemoved({ item, index });
                      }}
                    >
                      <TrashStrokeIcon />
                    </IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <section aria-labelledby="cart-summary" className="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
            <h3 id="cart-summary" className="text-small font-semibold">
              {content.summary}
            </h3>
            <dl className="flex flex-col gap-2 text-small">
              <div className={row}>
                <dt className="text-fg-muted">{content.subtotal}</dt>
                <dd className="tabular-nums">{money.format(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className={row}>
                  <dt className="text-fg-muted">{content.discount}</dt>
                  <dd className="text-success tabular-nums">−{money.format(discount)}</dd>
                </div>
              )}
              <div className={row}>
                <dt className="text-fg-muted">{content.delivery}</dt>
                <dd className="tabular-nums">{delivery ? money.format(delivery) : content.free}</dd>
              </div>
              <div className={`${row} border-t border-line pt-3 text-body font-semibold`}>
                <dt>{content.total}</dt>
                <dd aria-live="polite" className="tabular-nums">
                  {money.format(subtotal - discount + delivery)}
                </dd>
              </div>
            </dl>
            {delivery > 0 && <p className="text-caption text-fg-muted">{content.freeFrom(money.format(content.freeAbove - subtotal))}</p>}
            <form
              className="flex flex-col gap-1.5"
              onSubmit={(event) => {
                event.preventDefault();
                const code = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
                setRate(content.codes[code] ?? 0);
                setWrong(!(code in content.codes));
              }}
            >
              <Label htmlFor="cart-code">{content.code}</Label>
              <div className="flex gap-2">
                <Input
                  id="cart-code"
                  name="code"
                  autoComplete="off"
                  required
                  placeholder={content.codePlaceholder}
                  aria-invalid={wrong || undefined}
                  aria-describedby="cart-code-message"
                  onChange={() => setWrong(false)}
                />
                <Button type="submit" variant="secondary">
                  {content.apply}
                </Button>
              </div>
              <p id="cart-code-message" role="alert" className="text-caption text-danger empty:hidden">
                {wrong ? content.wrong : null}
              </p>
            </form>
            <Button asChild>
              <a href="#">{content.checkout}</a>
            </Button>
          </section>
        </div>
      )}
    </div>
  );
}
