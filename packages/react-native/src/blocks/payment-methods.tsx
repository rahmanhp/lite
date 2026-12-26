import { BankStrokeIcon, CreditCardStrokeIcon, DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Payment methods",
  lead: "We charge the default one on the first of each month.",
  add: "Add method",
  default: "Default",
  expiring: "Expires soon",
  more: (name: string) => `Actions for ${name}`,
  makeDefault: "Make default",
  update: "Update",
  remove: "Remove",
  changed: (name: string) => `${name} is now the default.`,
  removed: (name: string) => `${name} was removed.`,
  methods: [
    { id: "card-1", kind: "card", name: "Card ending in 4242", text: "Expires 08/2028", expiring: false },
    { id: "card-2", kind: "card", name: "Card ending in 1881", text: "Expires 01/2027", expiring: true },
    { id: "bank", kind: "bank", name: "Bank account ending in 6789", text: "Takes 2 to 3 days to arrive", expiring: false },
  ],
} as const;

/** Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default stays. */
export function PaymentMethods() {
  const [methods, setMethods] = useState<readonly (typeof content.methods)[number][]>(content.methods);
  const [main, setMain] = useState<string>(content.methods[0].id);
  const [message, setMessage] = useState("");
  return (
    <Card w="100%" maxW={640} gap={4} p={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.lead}
          </Text>
        </Box>
        <Button size="sm" variant="secondary">
          <PlusStrokeIcon />
          {content.add}
        </Button>
      </Box>
      <Box divide radius="card" border>
        {methods.map((method) => {
          const Glyph = method.kind === "bank" ? BankStrokeIcon : CreditCardStrokeIcon;
          return (
            <Box key={method.id} row align="center" gap={3} p={4}>
              <Box row size={40} align="center" justify="center" radius="md" bg="muted">
                <Icon as={Glyph} size={20} color="fgMuted" />
              </Box>
              <Box flex>
                <Box row wrap align="center" gap={2}>
                  <Text variant="small" weight="medium">
                    {method.name}
                  </Text>
                  {method.id === main && (
                    <Badge variant="secondary" self="center">
                      {content.default}
                    </Badge>
                  )}
                  {method.expiring && (
                    <Badge variant="warning" self="center">
                      {content.expiring}
                    </Badge>
                  )}
                </Box>
                <Text variant="caption" color="fgMuted">
                  {method.text}
                </Text>
              </Box>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton self="center" size="sm" aria-label={content.more(method.name)}>
                    <DotsThreeHorizontalStrokeIcon />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>{content.update}</DropdownMenuItem>
                  {method.id !== main && (
                    <>
                      <DropdownMenuItem
                        onSelect={() => {
                          setMain(method.id);
                          setMessage(content.changed(method.name));
                        }}
                      >
                        {content.makeDefault}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        tone="danger"
                        onSelect={() => {
                          setMethods(methods.filter((other) => other.id !== method.id));
                          setMessage(content.removed(method.name));
                        }}
                      >
                        {content.remove}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </Box>
          );
        })}
      </Box>
      <Text variant="small" color="fgMuted" aria-live="polite">
        {message || null}
      </Text>
    </Card>
  );
}
