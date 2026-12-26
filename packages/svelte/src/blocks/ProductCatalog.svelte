<script lang="ts">
  import {
    ArmchairStrokeIcon,
    BackpackStrokeIcon,
    CoffeeStrokeIcon,
    LampStrokeIcon,
    NotebookStrokeIcon,
    PenStrokeIcon,
    ShoppingCartStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
  import { Rating } from "@/components/ui/rating";
  import { SearchInput } from "@/components/ui/search-input";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";

  /** Example content: replace it with your own. */
  const content = {
    title: "Everything for your desk",
    search: "Search products",
    filter: "Filter products",
    kind: "Kind",
    sale: "On sale",
    stock: "In stock",
    sort: "Sort by",
    sorts: { popular: "Most popular", low: "Lowest price", high: "Highest price" },
    count: (count: number) => (count === 1 ? "1 product" : `${count} products`),
    add: "Add",
    addName: (name: string) => `Add ${name} to the cart`,
    added: (count: number) => `In cart: ${count}`,
    gone: "Sold out",
    before: "Before",
    reviews: (count: number) => (count === 1 ? "1 review" : `${count} reviews`),
    none: "Nothing matches. Try another word or remove a filter.",
    products: [
      { id: "lamp", name: "Desk lamp", kind: "Light", price: 48, was: 64, rating: 4.6, reviews: 212, stock: true },
      { id: "chair", name: "Reading chair", kind: "Furniture", price: 240, was: null, rating: 4.8, reviews: 96, stock: true },
      { id: "mug", name: "Stone mug", kind: "Kitchen", price: 18, was: null, rating: 4.4, reviews: 341, stock: true },
      { id: "notebook", name: "Dotted notebook", kind: "Paper", price: 12, was: null, rating: 4.7, reviews: 508, stock: true },
      { id: "bag", name: "Day backpack", kind: "Bags", price: 86, was: 110, rating: 4.3, reviews: 74, stock: true },
      { id: "pen", name: "Brass pen", kind: "Paper", price: 34, was: null, rating: 4.9, reviews: 58, stock: false },
    ],
  };

  /** Use your own pictures here. */
  const PICTURES: Record<string, RenderNode> = {
    lamp: lamp,
    chair: chair,
    mug: mug,
    notebook: notebook,
    bag: bag,
    pen: pen,
  };

  const KINDS = [...new Set(content.products.map((product) => product.kind))].sort().map((value) => ({ value, label: value }));

  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  /** A shop page: search, filters and an order that work together, with the price and the score on every card. */

  let query = $state("");
  let kind = $state.raw<string[]>([]);
  let sale = $state(false);
  let stock = $state(false);
  let sort = $state("popular");
  let cart = $state.raw<Record<string, number>>({});
  const filtered = $derived(kind.length > 0 || sale || stock);
  const shown = $derived(
    content.products
      .filter(
        (product) =>
          `${product.name} ${product.kind}`.toLowerCase().includes(query.trim().toLowerCase()) &&
          (kind.length === 0 || kind.includes(product.kind)) &&
          (!sale || product.was !== null) &&
          (!stock || product.stock),
      )
      .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.reviews - a.reviews)),
  );
</script>

{#snippet lamp()}
  <LampStrokeIcon />
{/snippet}

{#snippet chair()}
  <ArmchairStrokeIcon />
{/snippet}

{#snippet mug()}
  <CoffeeStrokeIcon />
{/snippet}

{#snippet notebook()}
  <NotebookStrokeIcon />
{/snippet}

{#snippet bag()}
  <BackpackStrokeIcon />
{/snippet}

{#snippet pen()}
  <PenStrokeIcon />
{/snippet}

<div class="w-full max-w-280 @container">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <SearchInput bind:value={query} aria-label={content.search} placeholder={content.search} class="w-full @min-[34rem]:w-64" />
  </div>
  <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
    <FilterChips
      aria-label={content.filter}
      class="w-auto min-w-60 flex-1"
      onClear={filtered
        ? () => {
            kind = [];
            sale = false;
            stock = false;
          }
        : undefined}
    >
      <FilterChipMenu bind:value={kind} label={content.kind} options={KINDS} />
      <FilterChip bind:pressed={sale}>
        {content.sale}
      </FilterChip>
      <FilterChip bind:pressed={stock}>
        {content.stock}
      </FilterChip>
    </FilterChips>
    <Select bind:value={sort}>
      <SelectTrigger size="sm" aria-label={content.sort} class="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {#each Object.entries(content.sorts) as [value, label] (value)}
          <SelectItem {value}>
            {label}
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>
  </div>
  <p role="status" class="mt-4 text-caption text-fg-muted">{shown.length > 0 ? content.count(shown.length) : content.none}</p>
  <ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 @min-[34rem]:grid-cols-3">
    {#each shown as product (product.id)}
      <li class="flex flex-col gap-3">
        <div class="relative flex aspect-4/3 items-center justify-center rounded-lg bg-muted text-fg-muted [&_svg]:size-12">
          <Render node={PICTURES[product.id]} />
          {#if product.was}
            <Badge variant="danger" class="absolute top-2 left-2">−{Math.round((1 - product.price / product.was) * 100)}%</Badge>
          {/if}
        </div>
        <div class="flex flex-1 flex-col gap-1">
          <h3 class="text-small font-semibold"><a href="#" class="rounded-sm hover:underline">{product.name}</a></h3>
          <div class="flex flex-wrap items-center gap-x-1.5 text-caption text-fg-muted">
            <Rating readOnly size="sm" value={product.rating} />
            {content.reviews(product.reviews)}
          </div>
        </div>
        <div class="flex min-h-8 flex-wrap items-center justify-between gap-x-1 gap-y-2">
          <p class="text-small font-semibold tabular-nums">
            {money.format(product.price)}{#if product.was}
              <s class="ml-1.5 font-regular text-fg-muted"><span class="sr-only">{content.before}{" "}</span>{money.format(product.was)}</s>
            {/if}
          </p>
          {#if product.stock}
            <Button
              size="sm"
              variant="secondary"
              aria-label={cart[product.id] ? undefined : content.addName(product.name)}
              onclick={() => (cart = { ...cart, [product.id]: (cart[product.id] ?? 0) + 1 })}
            >
              <ShoppingCartStrokeIcon aria-hidden="true" />
              {cart[product.id] ? content.added(cart[product.id]) : content.add}
            </Button>
          {:else}
            <span class="text-caption text-fg-muted">{content.gone}</span>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
</div>
