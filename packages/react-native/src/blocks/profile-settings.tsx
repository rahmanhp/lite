import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  title: "Profile",
  lead: "This is what other people in your workspace see.",
  initials: "AP",
  photo: "Photo",
  photoHint: "JPG or PNG, at least 200 by 200 pixels.",
  change: "Change photo",
  name: "Name",
  role: "Role",
  bio: "About",
  bioHint: (left: number) => `${left} characters left`,
  timezone: "Time zone",
  timezones: { jakarta: "Jakarta (GMT+7)", singapore: "Singapore (GMT+8)", london: "London (GMT+0)" },
  unsaved: "You have unsaved changes.",
  saved: "Your profile is saved.",
  discard: "Discard",
  save: "Save changes",
} as const;
const START = {
  name: "Ana Putri",
  role: "Product designer",
  bio: "I design the parts of Lite that you never notice.",
  timezone: "jakarta",
};
const LIMIT = 160;

/** Photo, name, role and time zone, with a save bar that appears only when something changed. */
export function ProfileSettings() {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [message, setMessage] = useState("");
  const changed = (Object.keys(START) as (keyof typeof START)[]).some((key) => draft[key] !== saved[key]);
  const edit = (change: Partial<typeof START>) => {
    setDraft({ ...draft, ...change });
    setMessage("");
  };
  return (
    <Box w="100%" maxW={640}>
      <Card gap={0} p={0} style={{ overflow: "hidden" }}>
        <Box>
          <Box gap={5} p={4}>
            <Box gap={1}>
              <Text variant="h5">{content.title}</Text>
              <Text variant="small" color="fgMuted">
                {content.lead}
              </Text>
            </Box>
            <Box row align="center" gap={4}>
              <Avatar size={56} role="img" aria-label={content.photo}>
                <AvatarFallback>{content.initials}</AvatarFallback>
              </Avatar>
              <Box shrink align="start" gap={1.5}>
                <Button size="sm" variant="secondary">
                  {content.change}
                </Button>
                <Text variant="caption" color="fgMuted">
                  {content.photoHint}
                </Text>
              </Box>
            </Box>
            <Box gap={4}>
              <Field>
                <FieldLabel>{content.name}</FieldLabel>
                <FieldControl>
                  <Input autoComplete="name" value={draft.name} onValueChange={(value) => edit({ name: value })} />
                </FieldControl>
              </Field>
              <Field>
                <FieldLabel>{content.role}</FieldLabel>
                <FieldControl>
                  <Input autoComplete="organization-title" value={draft.role} onValueChange={(value) => edit({ role: value })} />
                </FieldControl>
              </Field>
            </Box>
            <Field>
              <FieldLabel>{content.bio}</FieldLabel>
              <FieldControl>
                <Textarea rows={3} maxLength={LIMIT} value={draft.bio} onValueChange={(value) => edit({ bio: value })} />
              </FieldControl>
              <FieldMessage>{content.bioHint(LIMIT - draft.bio.length)}</FieldMessage>
            </Field>
            <Field>
              <FieldLabel>{content.timezone}</FieldLabel>
              <Select value={draft.timezone} onValueChange={(timezone) => edit({ timezone })}>
                <FieldControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FieldControl>
                <SelectContent>
                  {Object.entries(content.timezones).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </Box>
          {changed && (
            <Box row wrap align="center" justify="between" gap={3} borderTop bg="surface" px={4} py={3} aria-live="polite">
              <Text variant="small" color="fgMuted">
                {content.unsaved}
              </Text>
              <Box row gap={2} shrink>
                <Button size="sm" variant="ghost" onPress={() => setDraft(saved)}>
                  {content.discard}
                </Button>
                <Button
                  size="sm"
                  onPress={() => {
                    setSaved(draft);
                    setMessage(content.saved);
                  }}
                >
                  {content.save}
                </Button>
              </Box>
            </Box>
          )}
          {message !== "" && !changed && (
            <Box borderTop bg="surface" px={4} py={3}>
              <Text variant="small" color="fgMuted" aria-live="polite">
                {message}
              </Text>
            </Box>
          )}
        </Box>
      </Card>
    </Box>
  );
}
