/** @jsxImportSource preact */
import { armchairStrokeIcon, backpackStrokeIcon, coffeeStrokeIcon, lampStrokeIcon, notebookStrokeIcon, penStrokeIcon, shoppingCartStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips/preact";
import { Rating } from "@/components/ui/rating/preact";
import { SearchInput } from "@/components/ui/search-input/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";

const LampStrokeIcon = createIcon(lampStrokeIcon);
const ArmchairStrokeIcon = createIcon(armchairStrokeIcon);
const CoffeeStrokeIcon = createIcon(coffeeStrokeIcon);
const NotebookStrokeIcon = createIcon(notebookStrokeIcon);
const BackpackStrokeIcon = createIcon(backpackStrokeIcon);
const PenStrokeIcon = createIcon(penStrokeIcon);
const ShoppingCartStrokeIcon = createIcon(shoppingCartStrokeIcon);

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
const PICTURES: Record<string, Content> = {
  lamp: <LampStrokeIcon />,
  chair: <ArmchairStrokeIcon />,
  mug: <CoffeeStrokeIcon />,
  notebook: <NotebookStrokeIcon />,
  bag: <BackpackStrokeIcon />,
  pen: <PenStrokeIcon />,
};
const KINDS = [...new Set(content.products.map((product) => product.kind))].sort().map((value) => ({ value, label: value }));
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
/** A shop page: search, filters and an order that work together, with the price and the score on every card. */
export function ProductCatalog() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string[]>([]);
  const [sale, setSale] = useState(false);
  const [stock, setStock] = useState(false);
  const [sort, setSort] = useState("popular");
  const [cart, setCart] = useState<Record<string, number>>({});
  const filtered = kind.length > 0 || sale || stock;
  const shown = content.products
    .filter(
      (product) =>
        `${product.name} ${product.kind}`.toLowerCase().includes(query.trim().toLowerCase()) &&
        (kind.length === 0 || kind.includes(product.kind)) &&
        (!sale || product.was !== null) &&
        (!stock || product.stock),
    )
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.reviews - a.reviews));
  return (
    <div className="w-full max-w-280 @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <SearchInput aria-label={content.search} placeholder={content.search} className="w-full @min-[34rem]:w-64" value={query} onValueChange={setQuery} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          aria-label={content.filter}
          className="w-auto min-w-60 flex-1"
          onClear={
            filtered
              ? () => {
                  setKind([]);
                  setSale(false);
                  setStock(false);
                }
              : undefined
          }
        >
          <FilterChipMenu label={content.kind} options={KINDS} value={kind} onValueChange={setKind} />
          <FilterChip pressed={sale} onPressedChange={setSale}>
            {content.sale}
          </FilterChip>
          <FilterChip pressed={stock} onPressedChange={setStock}>
            {content.stock}
          </FilterChip>
        </FilterChips>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger size="sm" aria-label={content.sort} className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(content.sorts).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p role="status" className="mt-4 text-caption text-fg-muted">
        {shown.length > 0 ? content.count(shown.length) : content.none}
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 @min-[34rem]:grid-cols-3">
        {shown.map((product) => (
          <li key={product.id} className="flex flex-col gap-3">
            <div className="relative flex aspect-4/3 items-center justify-center rounded-lg bg-muted text-fg-muted [&_svg]:size-12">
              {PICTURES[product.id]}
              {product.was && (
                <Badge variant="danger" className="absolute top-2 left-2">
                  −{Math.round((1 - product.price / product.was) * 100)}%
                </Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-small font-semibold">
                <a href="#" className="rounded-sm hover:underline">
                  {product.name}
                </a>
              </h3>
              <div className="flex flex-wrap items-center gap-x-1.5 text-caption text-fg-muted">
                <Rating readOnly size="sm" value={product.rating} />
                {content.reviews(product.reviews)}
              </div>
            </div>
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <p className="text-small font-semibold tabular-nums">
                {money.format(product.price)}
                {product.was && (
                  <s className="ml-1.5 font-regular text-fg-muted">
                    <span className="sr-only">{content.before} </span>
                    {money.format(product.was)}
                  </s>
                )}
              </p>
              {product.stock ? (
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={cart[product.id] ? undefined : content.addName(product.name)}
                  onClick={() => setCart({ ...cart, [product.id]: (cart[product.id] ?? 0) + 1 })}
                >
                  <ShoppingCartStrokeIcon aria-hidden="true" />
                  {cart[product.id] ? content.added(cart[product.id]) : content.add}
                </Button>
              ) : (
                <span className="text-caption text-fg-muted">{content.gone}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
