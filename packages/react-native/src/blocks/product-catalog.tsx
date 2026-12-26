import {
  ArmchairStrokeIcon,
  BackpackStrokeIcon,
  CoffeeStrokeIcon,
  LampStrokeIcon,
  NotebookStrokeIcon,
  PenStrokeIcon,
  ShoppingCartStrokeIcon,
} from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { Rating } from "@/components/ui/rating";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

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
const PICTURES: Record<string, ReactNode> = {
  lamp: <Icon as={LampStrokeIcon} size={20} />,
  chair: <Icon as={ArmchairStrokeIcon} size={20} />,
  mug: <Icon as={CoffeeStrokeIcon} size={20} />,
  notebook: <Icon as={NotebookStrokeIcon} size={20} />,
  bag: <Icon as={BackpackStrokeIcon} size={20} />,
  pen: <Icon as={PenStrokeIcon} size={20} />,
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
    <Box w="100%" maxW={1120}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <SearchInput aria-label={content.search} placeholder={content.search} value={query} onValueChange={setQuery} style={{ flex: 1 }} />
      </Box>
      <Box row mt={4} wrap align="center" justify="between" gap={3}>
        <FilterChips
          minW={240}
          flex
          aria-label={content.filter}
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
          <SelectTrigger w={160} size="sm" aria-label={content.sort}>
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
      </Box>
      <Text variant="caption" color="fgMuted" aria-live="polite" style={{ marginTop: 16 }}>
        {shown.length > 0 ? content.count(shown.length) : content.none}
      </Text>
      <Box mt={3} cols={2} gapX={4} gapY={6}>
        {shown.map((product) => (
          <Box key={product.id} gap={3}>
            <Box row align="center" justify="center" radius="card" bg="muted" style={{ aspectRatio: 4 / 3 }}>
              {PICTURES[product.id]}
              {product.was && (
                <Badge variant="danger" self="center" style={{ position: "absolute", top: 8, left: 8 }}>
                  −{Math.round((1 - product.price / product.was) * 100)}%
                </Badge>
              )}
            </Box>
            <Box flex gap={1}>
              <Text variant="small" weight="semibold" role="heading">
                <Text>{product.name}</Text>
              </Text>
              <Box row wrap align="center" gapX={1.5}>
                <Rating readOnly size="sm" value={product.rating} />
                <Text variant="caption" color="fgMuted">
                  {content.reviews(product.reviews)}
                </Text>
              </Box>
            </Box>
            <Box row minH={32} wrap align="center" justify="between" gapX={1} gapY={2}>
              <Box shrink>
                <Text variant="small" weight="semibold" tabular>
                  {money.format(product.price)}
                </Text>
                {product.was && (
                  <Text variant="small" tabular color="fgMuted" style={{ marginStart: 6 }}>
                    {money.format(product.was)}
                  </Text>
                )}
              </Box>
              {product.stock ? (
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={cart[product.id] ? undefined : content.addName(product.name)}
                  onPress={() => setCart({ ...cart, [product.id]: (cart[product.id] ?? 0) + 1 })}
                >
                  <ShoppingCartStrokeIcon />
                  {cart[product.id] ? content.added(cart[product.id]) : content.add}
                </Button>
              ) : (
                <Text variant="caption" color="fgMuted">
                  {content.gone}
                </Text>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
