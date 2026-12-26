import { CoffeeStrokeIcon, LampStrokeIcon, NotebookStrokeIcon, ShoppingCartStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Text } from "@/components/ui/text";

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
const PICTURES: Record<string, ReactNode> = {
  lamp: <Icon as={LampStrokeIcon} size={32} color="fgMuted" />,
  mug: <Icon as={CoffeeStrokeIcon} size={32} color="fgMuted" />,
  notebook: <Icon as={NotebookStrokeIcon} size={32} color="fgMuted" />,
};
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is. */
export function Cart() {
  const [items, setItems] = useState(content.products);
  const [removed, setRemoved] = useState<{ item: (typeof items)[number]; index: number } | null>(null);
  const [rate, setRate] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [code, setCode] = useState("");
  const subtotal = items.reduce((sum, item) => sum + item.price * item.amount, 0);
  const discount = subtotal * rate;
  const delivery = subtotal >= content.freeAbove ? 0 : content.deliveryPrice;

  return (
    <Box w="100%" maxW={960}>
      <Text variant="h4">{content.title}</Text>
      {removed && (
        <Box row mt={3} align="center" justify="between" gap={3} radius="md" bg="muted" py={1.5} pr={1.5} pl={4} aria-live="polite">
          <Text variant="small">{content.removed(removed.item.name)}</Text>
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              setItems([...items.slice(0, removed.index), removed.item, ...items.slice(removed.index)]);
              setRemoved(null);
            }}
          >
            {content.undo}
          </Button>
        </Box>
      )}
      {items.length === 0 ? (
        <Box mt={4} align="center" gap={1} radius="card" border bg="bg" px={6} py={14}>
          <Icon as={ShoppingCartStrokeIcon} size={32} color="fgMuted" />
          <Text align="center" variant="small" weight="semibold">
            {content.empty}
          </Text>
          <Text align="center" variant="small" color="fgMuted">
            {content.emptyText}
          </Text>
          <Button mt={4} size="sm">
            {content.shop}
          </Button>
        </Box>
      ) : (
        <Box mt={4} gap={6}>
          <Box divide borderTop borderBottom aria-label={content.items} role="list">
            {items.map((item, index) => (
              <Box key={item.id} row gap={4} py={4}>
                <Box row size={80} align="center" justify="center" radius="md" bg="muted" aria-hidden>
                  {PICTURES[item.id]}
                </Box>
                <Box flex gap={3}>
                  <Box row align="start" justify="between" gap={3}>
                    <Box shrink>
                      <Text variant="small" weight="semibold" role="heading">
                        {item.name}
                      </Text>
                      <Text variant="caption" color="fgMuted">
                        {item.detail} · {money.format(item.price)} {content.each}
                      </Text>
                    </Box>
                    <Text variant="small" weight="semibold" tabular>
                      {money.format(item.price * item.amount)}
                    </Text>
                  </Box>
                  <Box row align="center" gap={2}>
                    <NumberInput
                      size="sm"
                      aria-label={content.amount(item.name)}
                      labels={{ decrease: `${content.less}: ${item.name}`, increase: `${content.more}: ${item.name}` }}
                      min={1}
                      max={20}
                      value={item.amount}
                      onValueChange={(amount) =>
                        amount && setItems(items.map((other) => (other.id === item.id ? { ...other, amount } : other)))
                      }
                      style={{ width: 128 }}
                    />
                    <IconButton
                      size="sm"
                      aria-label={content.remove(item.name)}
                      onPress={() => {
                        setItems(items.filter((other) => other.id !== item.id));
                        setRemoved({ item, index });
                      }}
                    >
                      <TrashStrokeIcon />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
          <Box gap={4} radius="card" border bg="bg" p={4}>
            <Text variant="small" weight="semibold" role="heading">
              {content.summary}
            </Text>
            <Box gap={2}>
              <Box row align="center" justify="between" gap={3}>
                <Text variant="small" color="fgMuted">
                  {content.subtotal}
                </Text>
                <Text variant="small" tabular>
                  {money.format(subtotal)}
                </Text>
              </Box>
              {discount > 0 && (
                <Box row align="center" justify="between" gap={3}>
                  <Text variant="small" color="fgMuted">
                    {content.discount}
                  </Text>
                  <Text variant="small" color="success" tabular>
                    −{money.format(discount)}
                  </Text>
                </Box>
              )}
              <Box row align="center" justify="between" gap={3}>
                <Text variant="small" color="fgMuted">
                  {content.delivery}
                </Text>
                <Text variant="small" tabular>
                  {delivery ? money.format(delivery) : content.free}
                </Text>
              </Box>
              <Box row align="center" justify="between" gap={3} borderTop pt={3}>
                <Text variant="body" weight="semibold">
                  {content.total}
                </Text>
                <Text variant="body" weight="semibold" tabular aria-live="polite">
                  {money.format(subtotal - discount + delivery)}
                </Text>
              </Box>
            </Box>
            {delivery > 0 && (
              <Text variant="caption" color="fgMuted">
                {content.freeFrom(money.format(content.freeAbove - subtotal))}
              </Text>
            )}
            <Field gap={1.5}>
              <FieldLabel>{content.code}</FieldLabel>
              <Box row gap={2}>
                <Input
                  autoComplete="off"
                  autoCapitalize="characters"
                  aria-label={content.code}
                  placeholder={content.codePlaceholder}
                  invalid={wrong}
                  value={code}
                  onValueChange={(value) => {
                    setCode(value);
                    setWrong(false);
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  variant="secondary"
                  onPress={() => {
                    const word = code.trim().toUpperCase();
                    setRate(content.codes[word] ?? 0);
                    setWrong(!(word in content.codes));
                  }}
                >
                  {content.apply}
                </Button>
              </Box>
              {wrong ? (
                <Text variant="caption" color="danger" role="alert">
                  {content.wrong}
                </Text>
              ) : null}
            </Field>
            <Button>{content.checkout}</Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
