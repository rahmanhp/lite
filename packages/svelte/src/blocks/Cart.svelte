<script lang="ts">
  import { CoffeeStrokeIcon, LampStrokeIcon, NotebookStrokeIcon, ShoppingCartStrokeIcon, TrashStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { NumberInput } from "@/components/ui/number-input";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";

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
  const PICTURES: Record<string, RenderNode> = { lamp: lamp, mug: mug, notebook: notebook };

  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  /** A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is. */

  let items = $state.raw(content.products);
  let removed = $state.raw<{ item: (typeof items)[number]; index: number } | null>(null);
  let rate = $state(0);
  let wrong = $state(false);
  const subtotal = $derived(items.reduce((sum, item) => sum + item.price * item.amount, 0));
  const discount = $derived(subtotal * rate);
  const delivery = $derived(subtotal >= content.freeAbove ? 0 : content.deliveryPrice);
  const row = "flex items-center justify-between gap-3";
</script>

{#snippet lamp()}
  <LampStrokeIcon />
{/snippet}

{#snippet mug()}
  <CoffeeStrokeIcon />
{/snippet}

{#snippet notebook()}
  <NotebookStrokeIcon />
{/snippet}

<div class="w-full max-w-240 @container">
  <h2 class="text-h4 font-semibold">{content.title}</h2>
  {#if removed}
    <p role="status" class="mt-3 flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-4 text-small">
      {content.removed(removed.item.name)}
      <Button
        size="sm"
        variant="ghost"
        onclick={() => {
          if (!removed) return;
          items = [...items.slice(0, removed.index), removed.item, ...items.slice(removed.index)];
          removed = null;
        }}
      >
        {content.undo}
      </Button>
    </p>
  {/if}{#if items.length === 0}
    <div class="mt-4 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-14 text-center">
      <ShoppingCartStrokeIcon aria-hidden="true" class="mb-2 size-8 text-fg-muted" />
      <p class="text-small font-semibold">{content.empty}</p>
      <p class="text-small text-fg-muted">{content.emptyText}</p>
      <Button size="sm" class="mt-4">
        {#snippet child({ props })}
          <a {...props} href="#">{content.shop}</a>
        {/snippet}
      </Button>
    </div>
  {:else}
    <div class="mt-4 grid items-start gap-6 @md:grid-cols-[1fr_18rem]">
      <ul aria-label={content.items} class="divide-y divide-line border-y border-line">
        {#each items as item, index (item.id)}
          <li class="flex gap-4 py-4">
            <span
              aria-hidden="true"
              class="flex size-20 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-8"
            >
              <Render node={PICTURES[item.id]} />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-3">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h3 class="text-small font-semibold">{item.name}</h3>
                  <p class="text-caption text-fg-muted">{item.detail} · {money.format(item.price)} {content.each}</p>
                </div>
                <p class="text-small font-semibold tabular-nums">{money.format(item.price * item.amount)}</p>
              </div>
              <div class="flex items-center gap-2">
                <NumberInput
                  size="sm"
                  class="w-28"
                  aria-label={content.amount(item.name)}
                  labels={{ decrease: `${content.less}: ${item.name}`, increase: `${content.more}: ${item.name}` }}
                  min={1}
                  max={20}
                  value={item.amount}
                  onValueChange={(amount) =>
                    amount && (items = items.map((other) => (other.id === item.id ? { ...other, amount } : other)))}
                />
                <IconButton
                  size="sm"
                  aria-label={content.remove(item.name)}
                  onclick={() => {
                    items = items.filter((other) => other.id !== item.id);
                    removed = { item, index };
                  }}
                >
                  <TrashStrokeIcon />
                </IconButton>
              </div>
            </div>
          </li>
        {/each}
      </ul>
      <section aria-labelledby="cart-summary" class="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
        <h3 id="cart-summary" class="text-small font-semibold">{content.summary}</h3>
        <dl class="flex flex-col gap-2 text-small">
          <div class={row}>
            <dt class="text-fg-muted">{content.subtotal}</dt>
            <dd class="tabular-nums">{money.format(subtotal)}</dd>
          </div>
          {#if discount > 0}
            <div class={row}>
              <dt class="text-fg-muted">{content.discount}</dt>
              <dd class="text-success tabular-nums">−{money.format(discount)}</dd>
            </div>
          {/if}
          <div class={row}>
            <dt class="text-fg-muted">{content.delivery}</dt>
            <dd class="tabular-nums">{delivery ? money.format(delivery) : content.free}</dd>
          </div>
          <div class={`${row} border-t border-line pt-3 text-body font-semibold`}>
            <dt>{content.total}</dt>
            <dd aria-live="polite" class="tabular-nums">{money.format(subtotal - discount + delivery)}</dd>
          </div>
        </dl>
        {#if delivery > 0}
          <p class="text-caption text-fg-muted">{content.freeFrom(money.format(content.freeAbove - subtotal))}</p>
        {/if}
        <form
          class="flex flex-col gap-1.5"
          onsubmit={(event) => {
            event.preventDefault();
            const code = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
            rate = content.codes[code] ?? 0;
            wrong = !(code in content.codes);
          }}
        >
          <Label for="cart-code">
            {content.code}
          </Label>
          <div class="flex gap-2">
            <Input
              id="cart-code"
              name="code"
              autocomplete="off"
              required
              placeholder={content.codePlaceholder}
              aria-invalid={wrong || undefined}
              aria-describedby="cart-code-message"
              oninput={() => (wrong = false)}
            />
            <Button type="submit" variant="secondary">
              {content.apply}
            </Button>
          </div>
          <p id="cart-code-message" role="alert" class="text-caption text-danger empty:hidden">{wrong ? content.wrong : null}</p>
        </form>
        <Button>
          {#snippet child({ props })}
            <a {...props} href="#">{content.checkout}</a>
          {/snippet}
        </Button>
      </section>
    </div>
  {/if}
</div>
