import { ChevronDownStrokeIcon, ChevronUpStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Pressable } from "@/components/ui/pressable";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Customers",
  lead: "Open one to see the details. The list stays where it is.",
  statuses: { active: "Active", trial: "Trial", paused: "Paused" },
  fields: { status: "Status", plan: "Plan", owner: "Owner", since: "Customer since" },
  activity: "Latest activity",
  position: (at: number, total: number) => `${at} of ${total}`,
  previous: "Previous customer",
  next: "Next customer",
  close: "Close",
  message: "Send message",
  edit: "Edit",
  customers: [
    {
      initials: "SB",
      name: "Studio Biru",
      email: "hello@studiobiru.com",
      status: "active",
      plan: "Team, 12 seats",
      owner: "Ana Putri",
      since: "March 2025",
      activity: ["Paid the December invoice, yesterday", "Added 2 seats, 12 December"],
    },
    {
      initials: "KN",
      name: "Kopi Nusantara",
      email: "team@kopinusantara.com",
      status: "trial",
      plan: "Team, 5 seats",
      owner: "Dina Kusuma",
      since: "December 2026",
      activity: ["Invited 3 people, today", "Started a trial, 20 December"],
    },
    {
      initials: "RT",
      name: "Rute Timur",
      email: "ops@rutetimur.com",
      status: "paused",
      plan: "Free",
      owner: "Bima Surya",
      since: "June 2024",
      activity: ["Paused the plan, 1 December", "Asked for an invoice, 28 November"],
    },
  ],
} as const;
const TONES = { active: "success", trial: "secondary", paused: "warning" } as const;

/** A list that opens each record in a side panel, with buttons to go to the previous and next one. */
export function RecordPanel() {
  const [open, setOpen] = useState(false);
  // Kept while the panel closes, so its content does not disappear before the panel does.
  const [at, setAt] = useState(0);
  const { customers, fields } = content;
  const customer = customers[at];
  const details = [
    [
      fields.status,
      <Badge key={"status"} variant={TONES[customer.status]}>
        {content.statuses[customer.status]}
      </Badge>,
    ],
    [fields.plan, customer.plan],
    [fields.owner, customer.owner],
    [fields.since, customer.since],
  ] as const;
  return (
    <Box w="100%" maxW={640} gap={4}>
      <Box>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box divide radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        {customers.map((item, i) => (
          <Box key={item.name}>
            <Pressable
              row
              w="100%"
              align="center"
              gap={3}
              px={4}
              py={3}
              onPress={() => {
                setAt(i);
                setOpen(true);
              }}
            >
              <Avatar aria-hidden>
                <AvatarFallback>{item.initials}</AvatarFallback>
              </Avatar>
              <Box flex>
                <Text align="left" truncate variant="small" weight="medium">
                  {item.name}
                </Text>
                <Text align="left" truncate variant="caption" color="fgMuted">
                  {item.email}
                </Text>
              </Box>
              <Badge variant={TONES[item.status]} self="center">
                {content.statuses[item.status]}
              </Badge>
            </Pressable>
          </Box>
        ))}
      </Box>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent style={{ gap: 24 }} closeLabel={content.close}>
          <SheetHeader>
            <SheetTitle>{customer.name}</SheetTitle>
            <SheetDescription>{customer.email}</SheetDescription>
          </SheetHeader>
          <Box row align="center" gap={1}>
            <IconButton size="sm" aria-label={content.previous} disabled={at === 0} onPress={() => setAt(at - 1)}>
              <ChevronUpStrokeIcon />
            </IconButton>
            <IconButton size="sm" aria-label={content.next} disabled={at === customers.length - 1} onPress={() => setAt(at + 1)}>
              <ChevronDownStrokeIcon />
            </IconButton>
            <Text variant="caption" color="fgMuted" aria-live="polite" style={{ marginStart: 4 }}>
              {content.position(at + 1, customers.length)}
            </Text>
          </Box>
          <Box gap={3}>
            {details.map(([label, value]) => (
              <Box key={label} row align="center" gap={6}>
                <Text variant="small" color="fgMuted" style={{ width: 96 }}>
                  {label}
                </Text>
                {typeof value === "string" ? <Text variant="small">{value}</Text> : value}
              </Box>
            ))}
          </Box>
          <Box borderTop pt={4}>
            <Text variant="small" weight="semibold" role="heading">
              {content.activity}
            </Text>
            <Box mt={2} gap={2}>
              {customer.activity.map((item) => (
                <Text key={item} variant="small" color="fgMuted">
                  {item}
                </Text>
              ))}
            </Box>
          </Box>
          <SheetFooter>
            <Button variant="secondary">{content.edit}</Button>
            <Button>{content.message}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </Box>
  );
}
