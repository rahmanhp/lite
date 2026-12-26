import { Component, computed, signal } from "@angular/core";
import {
  armchairStrokeIcon,
  backpackStrokeIcon,
  coffeeStrokeIcon,
  lampStrokeIcon,
  notebookStrokeIcon,
  penStrokeIcon,
  shoppingCartStrokeIcon,
} from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { Rating } from "@/components/ui/rating";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";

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
  lamp: { icon: lampStrokeIcon },
  chair: { icon: armchairStrokeIcon },
  mug: { icon: coffeeStrokeIcon },
  notebook: { icon: notebookStrokeIcon },
  bag: { icon: backpackStrokeIcon },
  pen: { icon: penStrokeIcon },
};

const KINDS = [...new Set(content.products.map((product) => product.kind))].sort().map((value) => ({ value, label: value }));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** A shop page: search, filters and an order that work together, with the price and the score on every card. */
@Component({
  selector: "app-product-catalog",
  imports: [
    Badge,
    Button,
    FilterChip,
    FilterChipMenu,
    FilterChips,
    Icon,
    Portal,
    Rating,
    Render,
    SearchInput,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-280 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <div
          liteSearchInput
          [(value)]="query"
          [aria-label]="content.search"
          [placeholder]="content.search"
          class="w-full @min-[34rem]:w-64"
        ></div>
      </div>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div liteFilterChips [aria-label]="content.filter" class="w-auto min-w-60 flex-1" [onClear]="filtered() ? run : undefined">
          <button liteFilterChipMenu [(checked)]="kind" [label]="content.kind" [options]="KINDS"></button>
          <button liteFilterChip [(pressed)]="sale">{{ content.sale }}</button>
          <button liteFilterChip [(pressed)]="stock">{{ content.stock }}</button>
        </div>
        <ng-container liteSelect [(value)]="sort">
          <button liteSelectTrigger size="sm" [aria-label]="content.sort" class="w-40">
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (item of Object.entries(content.sorts); track item[0]) {
              @let value = item[0]; @let label = item[1];
              <div liteSelectItem [value]="value">{{ label }}</div>
            }
          </div>
        </ng-container>
      </div>
      <p role="status" class="mt-4 text-caption text-fg-muted">{{ shown().length > 0 ? content.count(shown().length) : content.none }}</p>
      <ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 @min-[34rem]:grid-cols-3">
        @for (product of shown(); track product.id) {
          <li class="flex flex-col gap-3">
            <div class="relative flex aspect-4/3 items-center justify-center rounded-lg bg-muted text-fg-muted [&_svg]:size-12">
              <ng-container *liteRender="PICTURES[product.id]; let text">{{ text }}</ng-container>
              @if (product.was) {
                <span liteBadge variant="danger" class="absolute top-2 left-2"
                  >−{{ Math.round((1 - product.price / product.was) * 100) }}%</span
                >
              }
            </div>
            <div class="flex flex-1 flex-col gap-1">
              <h3 class="text-small font-semibold">
                <a href="#" class="rounded-sm hover:underline">{{ product.name }}</a>
              </h3>
              <div class="flex flex-wrap items-center gap-x-1.5 text-caption text-fg-muted">
                <div liteRating readOnly size="sm" [value]="product.rating"></div>
                {{ content.reviews(product.reviews) }}
              </div>
            </div>
            <div class="flex min-h-8 flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <p class="text-small font-semibold tabular-nums">
                <ng-container>{{ money.format(product.price) }}</ng-container>
                @if (product.was) {
                  <s class="ml-1.5 font-regular text-fg-muted">
                    <span class="sr-only">{{ content.before }}</span
                    >{{ money.format(product.was) }}</s
                  >
                }
              </p>
              @if (product.stock) {
                <button
                  liteButton
                  size="sm"
                  variant="secondary"
                  [aria-label]="cart()[product.id] ? undefined : content.addName(product.name)"
                  (click)="add(product.id)"
                >
                  <svg [liteIcon]="shoppingCartStrokeIcon"></svg>{{ cart()[product.id] ? content.added(cart()[product.id]) : content.add }}
                </button>
              } @else {
                <span class="text-caption text-fg-muted">{{ content.gone }}</span>
              }
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class ProductCatalog {
  protected readonly query = signal("");
  protected readonly kind = signal<string[]>([]);
  protected readonly sale = signal(false);
  protected readonly stock = signal(false);
  protected readonly sort = signal("popular");
  protected readonly cart = signal<Record<string, number>>({});
  protected readonly filtered = computed(() => this.kind().length > 0 || this.sale() || this.stock());
  protected readonly shown = computed(() =>
    content.products
      .filter(
        (product) =>
          `${product.name} ${product.kind}`.toLowerCase().includes(this.query().trim().toLowerCase()) &&
          (this.kind().length === 0 || this.kind().includes(product.kind)) &&
          (!this.sale() || product.was !== null) &&
          (!this.stock() || product.stock),
      )
      .sort((a, b) => (this.sort() === "low" ? a.price - b.price : this.sort() === "high" ? b.price - a.price : b.reviews - a.reviews)),
  );
  protected readonly run = () => {
    this.kind.set([]);
    this.sale.set(false);
    this.stock.set(false);
  };
  protected add(id: string) {
    this.cart.set({ ...this.cart(), [id]: (this.cart()[id] ?? 0) + 1 });
  }
  protected readonly content = content;
  protected readonly KINDS = KINDS;
  protected readonly Object = Object;
  protected readonly PICTURES = PICTURES;
  protected readonly Math = Math;
  protected readonly money = money;
  protected readonly shoppingCartStrokeIcon = shoppingCartStrokeIcon;
}
