import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Workspace",
  lead: "These settings apply to everyone in Lite Design.",
  mark: "L",
  logo: "Change logo",
  logoHint: "A square PNG or SVG works best.",
  name: "Name",
  nameValue: "Lite Design",
  address: "Address",
  prefix: "lite.design/",
  addressValue: "design",
  addressHint: "Old links stop working when you change it.",
  language: "Default language",
  languages: { en: "English", id: "Bahasa Indonesia" },
  save: "Save changes",
  danger: "Delete workspace",
  dangerText: "Removes every project, file and member. You cannot undo this.",
  confirm: "Delete “Lite Design”?",
  confirmText: "This removes 14 projects and access for 12 people. You cannot undo this.",
  cancel: "Cancel",
} as const;

/** Name, logo, address and language of a workspace, with deletion kept apart at the end. */
export function WorkspaceSettings() {
  return (
    <Box w="100%" maxW={640} gap={4}>
      <Card gap={5} p={4}>
        <Box gap={1}>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.lead}
          </Text>
        </Box>
        <Box row wrap align="center" gap={4}>
          <Box row size={56} align="center" justify="center" radius="card" bg="inverse" aria-hidden>
            <Text variant="h4" weight="semibold" color="bg">
              {content.mark}
            </Text>
          </Box>
          <Box align="start" gap={1.5} shrink>
            <Button size="sm" variant="secondary">
              {content.logo}
            </Button>
            <Text variant="caption" color="fgMuted">
              {content.logoHint}
            </Text>
          </Box>
        </Box>
        <Box gap={4}>
          <Field>
            <FieldLabel>{content.name}</FieldLabel>
            <FieldControl>
              <Input autoComplete="organization" defaultValue={content.nameValue} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.address}</FieldLabel>
            <Box row align="center" gap={2}>
              <Text variant="small" color="fgMuted">
                {content.prefix}
              </Text>
              <FieldControl>
                <Input defaultValue={content.addressValue} autoCapitalize="none" spellCheck={false} style={{ flex: 1 }} />
              </FieldControl>
            </Box>
            <FieldMessage>{content.addressHint}</FieldMessage>
          </Field>
          <Field>
            <FieldLabel>{content.language}</FieldLabel>
            <Select defaultValue="en">
              <FieldControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {Object.entries(content.languages).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Button self="end">{content.save}</Button>
        </Box>
      </Card>
      <Card wrap align="center" justify="between" gap={4} p={4} border="danger">
        <Box>
          <Text variant="small" weight="semibold" role="heading">
            {content.danger}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.dangerText}
          </Text>
        </Box>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="danger" size="sm">
              {content.danger}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>{content.confirm}</AlertDialogTitle>
            <AlertDialogDescription>{content.confirmText}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{content.cancel}</AlertDialogCancel>
              <AlertDialogAction tone="destructive">{content.danger}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </Box>
  );
}
