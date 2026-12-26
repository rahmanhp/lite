import { Component, computed, signal } from "@angular/core";
import { checkCircleStrokeIcon, lockStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { CountryPicker } from "@/components/ui/country-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Icon } from "@/lib/icon";
import { Focus } from "@/lib/focus";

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

const field = "flex min-w-0 flex-col gap-1.5";

/** Checkout on one page: contact, address, delivery and card, with the order and the full price in view all the time. */
@Component({
  selector: "app-checkout",
  imports: [Button, CountryPicker, Focus, Icon, Input, Label, PhoneInput, RadioGroup, RadioGroupItem],
  host: { class: "contents" },
  template: `
    @if (paid()) {
      <div
        role="status"
        class="flex w-full max-w-120 flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-14 text-center"
      >
        <svg [liteIcon]="checkCircleStrokeIcon" class="size-10 text-success"></svg>
        <h2 class="text-h5 font-semibold">{{ content.paid }}</h2>
        <p class="text-small text-fg-muted">{{ content.paidText(paid()) }}</p>
        <button liteButton size="sm" variant="secondary" class="mt-3" liteFocus (click)="paid.set('')">{{ content.again }}</button>
      </div>
    } @else {
      <div class="w-full max-w-240 @container">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <form class="mt-5 grid items-start gap-6 @md:grid-cols-[1fr_18rem]" (submit)="onFormSubmit($event)">
          <div class="flex min-w-0 flex-col gap-8">
            <fieldset class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
              <legend class="mb-3 text-h6 font-semibold">{{ content.contact }}</legend>
              <div [class]="field">
                <label liteLabel for="checkout-email">{{ content.email }}</label>
                <input liteInput id="checkout-email" name="email" type="email" autocomplete="email" required />
              </div>
              <div [class]="field">
                <label liteLabel for="checkout-phone">{{ content.phone }}</label>
                <div
                  litePhoneInput
                  id="checkout-phone"
                  name="phone"
                  defaultCountry="ID"
                  [suggested]="['ID', 'SG', 'MY']"
                  aria-describedby="checkout-phone-hint"
                ></div>
                <p id="checkout-phone-hint" class="text-caption text-fg-muted">{{ content.phoneHint }}</p>
              </div>
            </fieldset>
            <fieldset class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
              <legend class="mb-3 text-h6 font-semibold">{{ content.address }}</legend>
              <div [class]="field + ' @min-[30rem]:col-span-2'">
                <label liteLabel for="checkout-country">{{ content.country }}</label>
                <button liteCountryPicker id="checkout-country" name="country" value="ID" [suggested]="['ID', 'SG', 'MY']"></button>
              </div>
              <div [class]="field + ' @min-[30rem]:col-span-2'">
                <label liteLabel for="checkout-name">{{ content.name }}</label>
                <input liteInput id="checkout-name" name="name" autocomplete="name" required />
              </div>
              <div [class]="field + ' @min-[30rem]:col-span-2'">
                <label liteLabel for="checkout-street">{{ content.street }}</label>
                <input liteInput id="checkout-street" name="street" autocomplete="street-address" required />
              </div>
              <div [class]="field">
                <label liteLabel for="checkout-city">{{ content.city }}</label>
                <input liteInput id="checkout-city" name="city" autocomplete="address-level2" required />
              </div>
              <div [class]="field">
                <label liteLabel for="checkout-zip">{{ content.zip }}</label>
                <input liteInput id="checkout-zip" name="zip" autocomplete="postal-code" required />
              </div>
            </fieldset>
            <fieldset class="min-w-0">
              <legend class="mb-3 text-h6 font-semibold">{{ content.delivery }}</legend>
              <div liteRadioGroup [(value)]="way" [aria-label]="content.delivery" class="gap-2">
                @for (option of content.ways; track option.id) {
                  <label
                    [attr.for]="'checkout-' + option.id"
                    class="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-bg p-4 transition-colors has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-subtle"
                  >
                    <button liteRadioGroupItem [attr.id]="'checkout-' + option.id" [value]="option.id"></button>
                    <span class="min-w-0 flex-1">
                      <span class="block text-small font-medium">{{ option.name }}</span>
                      <span class="block text-caption text-fg-muted">{{ option.text }}</span>
                    </span>
                    <span class="text-small tabular-nums">{{ option.price ? money.format(option.price) : content.free }}</span>
                  </label>
                }
              </div>
            </fieldset>
            <fieldset class="grid min-w-0 grid-cols-2 gap-4">
              <legend class="mb-3 text-h6 font-semibold">{{ content.payment }}</legend>
              <div [class]="field + ' col-span-2'">
                <label liteLabel for="checkout-card">{{ content.card }}</label>
                <input
                  liteInput
                  id="checkout-card"
                  inputmode="numeric"
                  autocomplete="cc-number"
                  placeholder="0000 0000 0000 0000"
                  required
                />
              </div>
              <div [class]="field">
                <label liteLabel for="checkout-end">{{ content.end }}</label>
                <input liteInput id="checkout-end" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" required />
              </div>
              <div [class]="field">
                <label liteLabel for="checkout-code">{{ content.code }}</label>
                <input liteInput id="checkout-code" inputmode="numeric" autocomplete="cc-csc" placeholder="000" required />
              </div>
            </fieldset>
          </div>
          <section aria-labelledby="checkout-order" class="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
            <h3 id="checkout-order" class="text-small font-semibold">{{ content.order }}</h3>
            <dl class="flex flex-col gap-2 text-small">
              @for (item of content.items; track item.name) {
                <div class="flex justify-between gap-3">
                  <dt class="text-fg-muted">{{ item.amount }} × {{ item.name }}</dt>
                  <dd class="tabular-nums">{{ money.format(item.price) }}</dd>
                </div>
              }
              <div class="flex justify-between gap-3">
                <dt class="text-fg-muted">{{ content.delivery }}</dt>
                <dd class="tabular-nums">{{ delivery().price ? money.format(delivery().price) : content.free }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-line pt-3 text-body font-semibold">
                <dt>{{ content.total }}</dt>
                <dd class="tabular-nums">{{ total() }}</dd>
              </div>
            </dl>
            <button liteButton type="submit">{{ content.pay(total()) }}</button>
            <p class="flex items-center justify-center gap-1.5 text-caption text-fg-muted">
              <svg [liteIcon]="lockStrokeIcon" class="size-3.5"></svg>&ngsp;{{ content.safe }}
            </p>
          </section>
        </form>
      </div>
    }
  `,
})
export class Checkout {
  protected readonly way = signal(content.ways[0].id);
  protected readonly paid = signal("");
  protected readonly delivery = computed(() => content.ways.find((option) => option.id === this.way())!);
  protected readonly total = computed(() => money.format(content.items.reduce((sum, item) => sum + item.price, 0) + this.delivery().price));
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.paid.set(String(new FormData(event.currentTarget as HTMLFormElement).get("email")));
  }
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly content = content;
  protected readonly field = field;
  protected readonly money = money;
  protected readonly lockStrokeIcon = lockStrokeIcon;
}
