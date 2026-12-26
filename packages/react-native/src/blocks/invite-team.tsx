import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Invite your team",
  lead: "They will get an email with a link to join.",
  email: (n: number) => `Email of person ${n}`,
  role: (n: number) => `Role of person ${n}`,
  remove: (n: number) => `Remove person ${n}`,
  placeholder: "name@example.com",
  roles: { viewer: "Viewer", editor: "Editor", admin: "Admin" },
  add: "Add another",
  skip: "Skip for now",
  send: "Send invites",
} as const;

/** One row per person with an email and a role, and a way to do it later. */
export function InviteTeam() {
  const [rows, setRows] = useState([0, 1]);
  const next = useRef(2);
  const list = useRef<HTMLUListElement>(null);
  const add = () => {
    setRows([...rows, next.current]);
    next.current += 1;
  };
  const remove = (row: number) => {
    setRows(rows.filter((other) => other !== row));
    // The removed button had the focus: keep it in the list.
    list.current?.querySelector("input")?.focus();
  };
  return (
    <Card w="100%" maxW={520} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={4}>
        <Box gap={3} ref={list}>
          {rows.map((row, i) => (
            <Box key={row} row wrap align="center" gap={2}>
              <Input
                keyboardType="email-address"
                autoCapitalize="none"
                aria-label={content.email(i + 1)}
                placeholder={content.placeholder}
                style={{ flex: 1 }}
              />
              <Select defaultValue="editor">
                <SelectTrigger flex aria-label={content.role(i + 1)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(content.roles).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {rows.length > 1 && (
                <IconButton color="fgMuted" size="sm" aria-label={content.remove(i + 1)} onPress={() => remove(row)}>
                  <CancelStrokeIcon />
                </IconButton>
              )}
            </Box>
          ))}
        </Box>
        <Button self="start" color="link" variant="ghost" size="sm" onPress={add}>
          <PlusStrokeIcon />
          {content.add}
        </Button>
        <Box row wrap justify="end" gap={3}>
          <Button variant="ghost">{content.skip}</Button>
          <Button>{content.send}</Button>
        </Box>
      </Box>
    </Card>
  );
}
