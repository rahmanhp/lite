/** @jsxImportSource preact */
import { checkCircleStrokeIcon, lockStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { CountryPicker } from "@/components/ui/country-picker/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { PhoneInput } from "@/components/ui/phone-input/preact";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);
const LockStrokeIcon = createIcon(lockStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Checkout",
  contact: "Contact",
  email: "Email",
  phone: "Phone",
  phoneHint: "Only for questions about the delivery.",
  address: "Delivery address",
  country: "Country",
  name: "Full name",
  street: "Street and number",
  city: "City",
  zip: "Postal code",
  delivery: "Delivery",
  ways: [
    { id: "normal", name: "Normal", text: "Monday 4 January", price: 8 },
    { id: "fast", name: "Fast", text: "Tomorrow, before 18:00", price: 16 },
    { id: "pickup", name: "Pick it up", text: "Today, at the Senayan shop", price: 0 },
  ],
  free: "Free",
  payment: "Card",
  card: "Card number",
  end: "End date",
  code: "Security code",
  safe: "Your card details are encrypted.",
  pay: (amount: string) => `Pay ${amount}`,
  order: "Your order",
  total: "Total",
  items: [
    { name: "Desk lamp", amount: 1, price: 48 },
    { name: "Stone mug", amount: 2, price: 36 },
  ],
  paid: "Thank you for your order",
  paidText: (email: string) => `We sent the receipt to ${email}.`,
  again: "Back to the shop",
};
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
/** Checkout on one page: contact, address, delivery and card, with the order and the full price in view all the time. */
export function Checkout() {
  const [way, setWay] = useState(content.ways[0].id);
  const [paid, setPaid] = useState("");
  const delivery = content.ways.find((option) => option.id === way)!;
  const total = money.format(content.items.reduce((sum, item) => sum + item.price, 0) + delivery.price);
  const field = "flex min-w-0 flex-col gap-1.5";
  if (paid)
    return (
      <div role="status" className="flex w-full max-w-120 flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-14 text-center">
        <CheckCircleStrokeIcon aria-hidden="true" className="size-10 text-success" />
        <h2 className="text-h5 font-semibold">{content.paid}</h2>
        <p className="text-small text-fg-muted">{content.paidText(paid)}</p>
        <Button size="sm" variant="secondary" className="mt-3" autoFocus onClick={() => setPaid("")}>
          {content.again}
        </Button>
      </div>
    );
  return (
    <div className="w-full max-w-240 @container">
      <h2 className="text-h4 font-semibold">{content.title}</h2>
      <form
        className="mt-5 grid items-start gap-6 @md:grid-cols-[1fr_18rem]"
        onSubmit={(event) => {
          event.preventDefault();
          setPaid(String(new FormData(event.currentTarget).get("email")));
        }}
      >
        <div className="flex min-w-0 flex-col gap-8">
          <fieldset className="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
            <legend className="mb-3 text-h6 font-semibold">{content.contact}</legend>
            <div className={field}>
              <Label htmlFor="checkout-email">{content.email}</Label>
              <Input id="checkout-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className={field}>
              <Label htmlFor="checkout-phone">{content.phone}</Label>
              <PhoneInput id="checkout-phone" name="phone" defaultCountry="ID" suggested={["ID", "SG", "MY"]} aria-describedby="checkout-phone-hint" />
              <p id="checkout-phone-hint" className="text-caption text-fg-muted">
                {content.phoneHint}
              </p>
            </div>
          </fieldset>
          <fieldset className="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
            <legend className="mb-3 text-h6 font-semibold">{content.address}</legend>
            <div className={`${field} @min-[30rem]:col-span-2`}>
              <Label htmlFor="checkout-country">{content.country}</Label>
              <CountryPicker id="checkout-country" name="country" defaultValue="ID" suggested={["ID", "SG", "MY"]} />
            </div>
            <div className={`${field} @min-[30rem]:col-span-2`}>
              <Label htmlFor="checkout-name">{content.name}</Label>
              <Input id="checkout-name" name="name" autoComplete="name" required />
            </div>
            <div className={`${field} @min-[30rem]:col-span-2`}>
              <Label htmlFor="checkout-street">{content.street}</Label>
              <Input id="checkout-street" name="street" autoComplete="street-address" required />
            </div>
            <div className={field}>
              <Label htmlFor="checkout-city">{content.city}</Label>
              <Input id="checkout-city" name="city" autoComplete="address-level2" required />
            </div>
            <div className={field}>
              <Label htmlFor="checkout-zip">{content.zip}</Label>
              <Input id="checkout-zip" name="zip" autoComplete="postal-code" required />
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-3 text-h6 font-semibold">{content.delivery}</legend>
            <RadioGroup value={way} onValueChange={setWay} aria-label={content.delivery} className="gap-2">
              {content.ways.map((option) => (
                <label
                  key={option.id}
                  htmlFor={`checkout-${option.id}`}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-bg p-4 transition-colors has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-subtle"
                >
                  <RadioGroupItem id={`checkout-${option.id}`} value={option.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-small font-medium">{option.name}</span>
                    <span className="block text-caption text-fg-muted">{option.text}</span>
                  </span>
                  <span className="text-small tabular-nums">{option.price ? money.format(option.price) : content.free}</span>
                </label>
              ))}
            </RadioGroup>
          </fieldset>
          <fieldset className="grid min-w-0 grid-cols-2 gap-4">
            <legend className="mb-3 text-h6 font-semibold">{content.payment}</legend>
            <div className={`${field} col-span-2`}>
              <Label htmlFor="checkout-card">{content.card}</Label>
              <Input id="checkout-card" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" required />
            </div>
            <div className={field}>
              <Label htmlFor="checkout-end">{content.end}</Label>
              <Input id="checkout-end" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" required />
            </div>
            <div className={field}>
              <Label htmlFor="checkout-code">{content.code}</Label>
              <Input id="checkout-code" inputMode="numeric" autoComplete="cc-csc" placeholder="000" required />
            </div>
          </fieldset>
        </div>
        <section aria-labelledby="checkout-order" className="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
          <h3 id="checkout-order" className="text-small font-semibold">
            {content.order}
          </h3>
          <dl className="flex flex-col gap-2 text-small">
            {content.items.map((item) => (
              <div key={item.name} className="flex justify-between gap-3">
                <dt className="text-fg-muted">
                  {item.amount} × {item.name}
                </dt>
                <dd className="tabular-nums">{money.format(item.price)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">{content.delivery}</dt>
              <dd className="tabular-nums">{delivery.price ? money.format(delivery.price) : content.free}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-line pt-3 text-body font-semibold">
              <dt>{content.total}</dt>
              <dd className="tabular-nums">{total}</dd>
            </div>
          </dl>
          <Button type="submit">{content.pay(total)}</Button>
          <p className="flex items-center justify-center gap-1.5 text-caption text-fg-muted">
            <LockStrokeIcon aria-hidden="true" className="size-3.5" />
            {content.safe}
          </p>
        </section>
      </form>
    </div>
  );
}
