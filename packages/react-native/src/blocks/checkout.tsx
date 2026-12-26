import { CheckCircleStrokeIcon, LockStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { CountryPicker } from "@/components/ui/country-picker";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Pressable } from "@/components/ui/pressable";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Text } from "@/components/ui/text";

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
      <Box w="100%" maxW={480} align="center" gap={2} radius="card" border bg="bg" px={6} py={14} aria-live="polite">
        <Icon as={CheckCircleStrokeIcon} size={40} color="success" />
        <Text align="center" variant="h5">
          {content.paid}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.paidText(paid)}
        </Text>
        <Button mt={3} size="sm" variant="secondary" onPress={() => setPaid("")}>
          {content.again}
        </Button>
      </Box>
    );
  return (
    <Box w="100%" maxW={960}>
      <Text variant="h4">{content.title}</Text>
      <Box mt={5} gap={6}>
        <Box shrink gap={8}>
          <Box shrink gap={4}>
            <Text variant="h6" weight="semibold" style={{ marginBottom: 12 }}>
              {content.contact}
            </Text>
            <Box shrink gap={1.5}>
              <Label>{content.email}</Label>
              <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.phone}</Label>
              <PhoneInput defaultCountry="ID" suggested={["ID", "SG", "MY"]} />
              <Text variant="caption" color="fgMuted">
                {content.phoneHint}
              </Text>
            </Box>
          </Box>
          <Box shrink gap={4}>
            <Text variant="h6" weight="semibold" style={{ marginBottom: 12 }}>
              {content.address}
            </Text>
            <Box shrink gap={1.5}>
              <Label>{content.country}</Label>
              <CountryPicker defaultValue="ID" suggested={["ID", "SG", "MY"]} />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.name}</Label>
              <Input autoComplete="name" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.street}</Label>
              <Input autoComplete="street-address" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.city}</Label>
              <Input autoComplete="address-level2" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.zip}</Label>
              <Input autoComplete="postal-code" />
            </Box>
          </Box>
          <Box shrink>
            <Text variant="h6" weight="semibold" style={{ marginBottom: 12 }}>
              {content.delivery}
            </Text>
            <RadioGroup gap={2} value={way} onValueChange={setWay} aria-label={content.delivery}>
              {content.ways.map((option) => (
                <Pressable key={option.id} row align="center" gap={3} radius="card" border bg="bg" p={4}>
                  <RadioGroupItem value={option.id} />
                  <Box flex>
                    <Text variant="small" weight="medium">
                      {option.name}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {option.text}
                    </Text>
                  </Box>
                  <Text variant="small" tabular>
                    {option.price ? money.format(option.price) : content.free}
                  </Text>
                </Pressable>
              ))}
            </RadioGroup>
          </Box>
          <Box shrink cols={2} gap={4}>
            <Text variant="h6" weight="semibold" style={{ marginBottom: 12 }}>
              {content.payment}
            </Text>
            <Box shrink gap={1.5} /* TODO(port): col-span-2 */>
              <Label>{content.card}</Label>
              <Input inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.end}</Label>
              <Input inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" />
            </Box>
            <Box shrink gap={1.5}>
              <Label>{content.code}</Label>
              <Input inputMode="numeric" autoComplete="cc-csc" placeholder="000" />
            </Box>
          </Box>
        </Box>
        <Box gap={4} radius="card" border bg="bg" p={4}>
          <Text variant="small" weight="semibold" role="heading">
            {content.order}
          </Text>
          <Box gap={2}>
            {content.items.map((item) => (
              <Box key={item.name} row justify="between" gap={3}>
                <Text variant="small" color="fgMuted">
                  {item.amount} × {item.name}
                </Text>
                <Text variant="small" tabular>
                  {money.format(item.price)}
                </Text>
              </Box>
            ))}
            <Box row justify="between" gap={3}>
              <Text variant="small" color="fgMuted">
                {content.delivery}
              </Text>
              <Text variant="small" tabular>
                {delivery.price ? money.format(delivery.price) : content.free}
              </Text>
            </Box>
            <Box row justify="between" gap={3} borderTop pt={3}>
              <Text variant="body" weight="semibold">
                {content.total}
              </Text>
              <Text variant="body" weight="semibold" tabular>
                {total}
              </Text>
            </Box>
          </Box>
          <Button
            onPress={() => {
              setPaid(String(new FormData(event.currentTarget).get("email")));
            }}
          >
            {content.pay(total)}
          </Button>
          <Box row align="center" justify="center" gap={1.5}>
            <Icon as={LockStrokeIcon} size={14} color="fgMuted" />
            <Text variant="caption" color="fgMuted">
              {content.safe}
            </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
