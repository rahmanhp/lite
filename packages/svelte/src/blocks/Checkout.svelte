<script lang="ts">
  import { CheckCircleStrokeIcon, LockStrokeIcon } from "@liteds/icons-svelte";
  import { takeFocus } from "@/lib/focus";
  import { Button } from "@/components/ui/button";
  import { CountryPicker } from "@/components/ui/country-picker";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { PhoneInput } from "@/components/ui/phone-input";
  import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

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

  let way = $state(content.ways[0].id);
  let paid = $state("");
  const delivery = $derived(content.ways.find((option) => option.id === way)!);
  const total = $derived(money.format(content.items.reduce((sum, item) => sum + item.price, 0) + delivery.price));
  const field = "flex min-w-0 flex-col gap-1.5";
</script>

{#if paid}
  <div role="status" class="flex w-full max-w-120 flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-14 text-center">
    <CheckCircleStrokeIcon aria-hidden="true" class="size-10 text-success" />
    <h2 class="text-h5 font-semibold">{content.paid}</h2>
    <p class="text-small text-fg-muted">{content.paidText(paid)}</p>
    <Button size="sm" variant="secondary" class="mt-3" {@attach takeFocus} onclick={() => (paid = "")}>
      {content.again}
    </Button>
  </div>
{:else}
  <div class="w-full max-w-240 @container">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <form
      class="mt-5 grid items-start gap-6 @md:grid-cols-[1fr_18rem]"
      onsubmit={(event) => {
        event.preventDefault();
        paid = String(new FormData(event.currentTarget).get("email"));
      }}
    >
      <div class="flex min-w-0 flex-col gap-8">
        <fieldset class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
          <legend class="mb-3 text-h6 font-semibold">{content.contact}</legend>
          <div class={field}>
            <Label for="checkout-email">
              {content.email}
            </Label><Input id="checkout-email" name="email" type="email" autocomplete="email" required />
          </div>
          <div class={field}>
            <Label for="checkout-phone">
              {content.phone}
            </Label><PhoneInput
              id="checkout-phone"
              name="phone"
              defaultCountry="ID"
              suggested={["ID", "SG", "MY"]}
              aria-describedby="checkout-phone-hint"
            />
            <p id="checkout-phone-hint" class="text-caption text-fg-muted">{content.phoneHint}</p>
          </div>
        </fieldset>
        <fieldset class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
          <legend class="mb-3 text-h6 font-semibold">{content.address}</legend>
          <div class={`${field} @min-[30rem]:col-span-2`}>
            <Label for="checkout-country">
              {content.country}
            </Label><CountryPicker id="checkout-country" name="country" defaultValue="ID" suggested={["ID", "SG", "MY"]} />
          </div>
          <div class={`${field} @min-[30rem]:col-span-2`}>
            <Label for="checkout-name">
              {content.name}
            </Label><Input id="checkout-name" name="name" autocomplete="name" required />
          </div>
          <div class={`${field} @min-[30rem]:col-span-2`}>
            <Label for="checkout-street">
              {content.street}
            </Label><Input id="checkout-street" name="street" autocomplete="street-address" required />
          </div>
          <div class={field}>
            <Label for="checkout-city">
              {content.city}
            </Label><Input id="checkout-city" name="city" autocomplete="address-level2" required />
          </div>
          <div class={field}>
            <Label for="checkout-zip">
              {content.zip}
            </Label><Input id="checkout-zip" name="zip" autocomplete="postal-code" required />
          </div>
        </fieldset>
        <fieldset class="min-w-0">
          <legend class="mb-3 text-h6 font-semibold">{content.delivery}</legend>
          <RadioGroup bind:value={way} aria-label={content.delivery} class="gap-2">
            {#each content.ways as option (option.id)}
              <label
                for={`checkout-${option.id}`}
                class="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-bg p-4 transition-colors has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-subtle"
              >
                <RadioGroupItem id={`checkout-${option.id}`} value={option.id} />
                <span class="min-w-0 flex-1">
                  <span class="block text-small font-medium">{option.name}</span>
                  <span class="block text-caption text-fg-muted">{option.text}</span>
                </span>
                <span class="text-small tabular-nums">{option.price ? money.format(option.price) : content.free}</span>
              </label>
            {/each}
          </RadioGroup>
        </fieldset>
        <fieldset class="grid min-w-0 grid-cols-2 gap-4">
          <legend class="mb-3 text-h6 font-semibold">{content.payment}</legend>
          <div class={`${field} col-span-2`}>
            <Label for="checkout-card">
              {content.card}
            </Label><Input id="checkout-card" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" required />
          </div>
          <div class={field}>
            <Label for="checkout-end">
              {content.end}
            </Label><Input id="checkout-end" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" required />
          </div>
          <div class={field}>
            <Label for="checkout-code">
              {content.code}
            </Label><Input id="checkout-code" inputmode="numeric" autocomplete="cc-csc" placeholder="000" required />
          </div>
        </fieldset>
      </div>
      <section aria-labelledby="checkout-order" class="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
        <h3 id="checkout-order" class="text-small font-semibold">{content.order}</h3>
        <dl class="flex flex-col gap-2 text-small">
          {#each content.items as item (item.name)}
            <div class="flex justify-between gap-3">
              <dt class="text-fg-muted">{item.amount} × {item.name}</dt>
              <dd class="tabular-nums">{money.format(item.price)}</dd>
            </div>
          {/each}
          <div class="flex justify-between gap-3">
            <dt class="text-fg-muted">{content.delivery}</dt>
            <dd class="tabular-nums">{delivery.price ? money.format(delivery.price) : content.free}</dd>
          </div>
          <div class="flex justify-between gap-3 border-t border-line pt-3 text-body font-semibold">
            <dt>{content.total}</dt>
            <dd class="tabular-nums">{total}</dd>
          </div>
        </dl>
        <Button type="submit">
          {content.pay(total)}
        </Button>
        <p class="flex items-center justify-center gap-1.5 text-caption text-fg-muted">
          <LockStrokeIcon aria-hidden="true" class="size-3.5" />
          {content.safe}
        </p>
      </section>
    </form>
  </div>
{/if}
