import { CheckStrokeIcon, PlusStrokeIcon, SignOutStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Accounts",
  accounts: [
    { initials: "AP", name: "Ana Putri", email: "ana@example.com", signedOut: false },
    { initials: "LD", name: "Lite Design", email: "ana@lite.design", signedOut: false },
    { initials: "SB", name: "Studio Biru", email: "hello@studiobiru.com", signedOut: true },
  ],
  signedOut: "Signed out",
  add: "Add another account",
  signOut: "Sign out of all accounts",
} as const;
const row = "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-small transition-colors hover:bg-muted";

/** Every account on this device, the one in use marked, and ways to add one or leave them all. */
export function AccountSwitcher() {
  const [current, setCurrent] = useState<string>(content.accounts[0].email);
  return (
    <Card w="100%" maxW={360} gap={1} p={2}>
      <Box px={3} py={2}>
        <Text variant="caption" weight="medium" color="fgMuted">
          {content.title}
        </Text>
      </Box>
      <Box gap={0.5}>
        {content.accounts.map((account) => {
          const active = account.email === current;
          return (
            <Box key={account.email}>
              <Pressable row w="100%" align="center" gap={3} radius="md" px={3} py={2} onPress={() => setCurrent(account.email)}>
                <Avatar aria-hidden>
                  <AvatarFallback>{account.initials}</AvatarFallback>
                </Avatar>
                <Box flex>
                  <Text align="left" variant="small" truncate weight="medium">
                    {account.name}
                  </Text>
                  <Text align="left" variant="caption" truncate color="fgMuted">
                    {account.email}
                  </Text>
                </Box>
                {active ? (
                  <Icon as={CheckStrokeIcon} size={16} color="link" />
                ) : (
                  account.signedOut && (
                    <Badge variant="secondary" self="center">
                      {content.signedOut}
                    </Badge>
                  )
                )}
              </Pressable>
            </Box>
          );
        })}
      </Box>
      <Separator my={1} />
      <Pressable row w="100%" align="center" gap={3} radius="md" px={3} py={2}>
        <Icon as={PlusStrokeIcon} size={16} color="fgMuted" />
        <Text align="left" variant="small">
          {content.add}
        </Text>
      </Pressable>
      <Pressable row w="100%" align="center" gap={3} radius="md" px={3} py={2}>
        <Icon as={SignOutStrokeIcon} size={16} color="fgMuted" />
        <Text align="left" variant="small">
          {content.signOut}
        </Text>
      </Pressable>
    </Card>
  );
}
