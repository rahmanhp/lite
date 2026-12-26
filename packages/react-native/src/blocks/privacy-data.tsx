import { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Privacy and data",
  lead: "What we keep about you, and how to take it with you.",
  toggles: [
    { label: "Usage statistics", text: "Helps us find what is slow or broken.", on: true },
    { label: "Personal tips", text: "Suggestions based on how you use the app.", on: false },
  ],
  exportTitle: "Download your data",
  exportText: "We email you a link when the file is ready, usually within an hour.",
  include: "Include",
  parts: ["Profile", "Projects", "Comments"],
  request: "Request download",
  requested: "We are preparing your file. The link goes to ana@example.com.",
  deleteTitle: "Delete account",
  deleteText: "Your account closes now and your data is erased after 30 days.",
  confirm: "Delete your account?",
  confirmText: "You have 30 days to sign in and undo it. After that, your data is gone for good.",
  cancel: "Cancel",
} as const;

/** Switches for optional data, a download of your own data, and closing the account. */
export function PrivacyData() {
  const [parts, setParts] = useState<string[]>([...content.parts]);
  const [requested, setRequested] = useState(false);
  return (
    <Card w="100%" maxW={640} gap={0} divide p={4}>
      <Box gap={1} pb={5}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      {content.toggles.map((toggle, i) => (
        <Box key={toggle.label} row align="center" justify="between" gap={4} py={4}>
          <Box shrink>
            <Label>{toggle.label}</Label>
            <Text variant="caption" color="fgMuted">
              {toggle.text}
            </Text>
          </Box>
          <Switch aria-label={toggle.label} defaultChecked={toggle.on} />
        </Box>
      ))}
      <Box gap={3} py={5}>
        <Box>
          <Text variant="small" weight="semibold" role="heading">
            {content.exportTitle}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.exportText}
          </Text>
        </Box>
        <Box row wrap gapX={5} gapY={2} role="group" aria-label={content.include}>
          {content.parts.map((part) => (
            <Checkbox
              key={part}
              checked={parts.includes(part)}
              onCheckedChange={(checked) => {
                setParts(checked ? [...parts, part] : parts.filter((other) => other !== part));
                setRequested(false);
              }}
            >
              {part}
            </Checkbox>
          ))}
        </Box>
        <Button self="start" size="sm" variant="secondary" disabled={parts.length === 0} onPress={() => setRequested(true)}>
          {content.request}
        </Button>
        {requested ? (
          <Text variant="caption" color="success" aria-live="polite">
            {content.requested}
          </Text>
        ) : null}
      </Box>
      <Box row wrap align="center" justify="between" gap={4} pt={5}>
        <Box shrink>
          <Text variant="small" weight="semibold" role="heading">
            {content.deleteTitle}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.deleteText}
          </Text>
        </Box>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="danger" size="sm">
              {content.deleteTitle}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>{content.confirm}</AlertDialogTitle>
            <AlertDialogDescription>{content.confirmText}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{content.cancel}</AlertDialogCancel>
              <AlertDialogAction tone="destructive">{content.deleteTitle}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Box>
    </Card>
  );
}
