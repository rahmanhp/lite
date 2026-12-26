import { GlobeSimpleStrokeIcon, LockStrokeIcon, ShareStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  file: "Launch plan",
  fileText: "Edited by Ana 10 minutes ago",
  open: "Share",
  title: "Share “Launch plan”",
  text: "People you add get an email with the link.",
  add: "Add people",
  placeholder: "Name or email",
  invite: "Invite",
  role: "They can",
  roles: { view: "Can view", comment: "Can comment", edit: "Can edit" },
  remove: "Remove",
  roleOf: (name: string) => `Access of ${name}`,
  who: "People with access",
  owner: "Owner",
  invited: (count: number) => (count === 1 ? "1 person invited" : `${count} people invited`),
  removed: (name: string) => `${name} no longer has access`,
  general: "Anyone else",
  access: { off: "Only people above", link: "Anyone with the link" },
  accessText: { off: "The link opens only for people on the list.", link: "No sign-in needed. They can view." },
  link: "Link",
  address: "https://example.com/files/launch-plan",
  me: "ana",
  people: [
    { id: "ana", name: "Ana Putri", detail: "ana@example.com" },
    { id: "bima", name: "Bima Surya", detail: "bima@example.com" },
    { id: "citra", name: "Citra Lestari", detail: "citra@example.com" },
    { id: "dina", name: "Dina Kusuma", detail: "dina@example.com" },
    { id: "eko", name: "Eko Wijaya", detail: "eko@example.com" },
  ],
};
type Role = keyof typeof content.roles;
type Access = keyof typeof content.access;
const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

/** Who can open a file: invite people with a role, change or remove access, and decide what the link does. */
export function ShareDialog() {
  const [members, setMembers] = useState<{ id: string; role: Role }[]>([{ id: "bima", role: "edit" }]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [role, setRole] = useState<Role>("view");
  const [access, setAccess] = useState<Access>("off");
  const [message, setMessage] = useState("");
  const person = (id: string) => content.people.find((other) => other.id === id)!;
  const free = content.people.filter((other) => other.id !== content.me && !members.some((member) => member.id === other.id));
  const AccessIcon = access === "link" ? GlobeSimpleStrokeIcon : LockStrokeIcon;
  const roles = Object.entries(content.roles).map(([value, label]) => (
    <SelectItem key={value} value={value}>
      {label}
    </SelectItem>
  ));
  return (
    <Card row w="100%" maxW={480} align="center" justify="between" gap={4} p={4}>
      <Box shrink>
        <Text truncate variant="small" weight="semibold" role="heading">
          {content.file}
        </Text>
        <Text truncate variant="caption" color="fgMuted">
          {content.fileText}
        </Text>
      </Box>
      <Dialog onOpenChange={() => setMessage("")}>
        <DialogTrigger asChild>
          <Button self="center" size="sm">
            <ShareStrokeIcon />
            {content.open}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{content.title}</DialogTitle>
            <DialogDescription>{content.text}</DialogDescription>
          </DialogHeader>
          <Box gap={2}>
            <PeoplePicker
              aria-label={content.add}
              placeholder={content.placeholder}
              people={free}
              value={chosen}
              onValueChange={setChosen}
            />
            <Box row justify="end" gap={2}>
              <Select value={role} onValueChange={(value) => setRole(value as Role)}>
                <SelectTrigger w={144} size="sm" aria-label={content.role}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>{roles}</SelectContent>
              </Select>
              <Button
                size="sm"
                disabled={chosen.length === 0}
                onPress={() => {
                  if (chosen.length === 0) return;
                  setMembers([...members, ...chosen.map((id) => ({ id, role }))]);
                  setMessage(content.invited(chosen.length));
                  setChosen([]);
                }}
              >
                {content.invite}
              </Button>
            </Box>
          </Box>
          <Box gap={3}>
            <Text variant="small" weight="semibold" role="heading">
              {content.who}
            </Text>
            <Box gap={3}>
              {[{ id: content.me, role: null }, ...members].map((member) => {
                const { name, detail } = person(member.id);
                return (
                  <Box key={member.id} row align="center" gap={3}>
                    <Avatar size={32}>
                      <AvatarFallback>{initials(name)}</AvatarFallback>
                    </Avatar>
                    <Box flex>
                      <Text truncate variant="small" weight="medium">
                        {name}
                      </Text>
                      <Text truncate variant="caption" color="fgMuted">
                        {detail}
                      </Text>
                    </Box>
                    {member.role ? (
                      <Select
                        value={member.role}
                        onValueChange={(value) => {
                          if (value === "remove") {
                            setMembers(members.filter((other) => other.id !== member.id));
                            setMessage(content.removed(name));
                          } else setMembers(members.map((other) => (other.id === member.id ? { ...other, role: value as Role } : other)));
                        }}
                      >
                        <SelectTrigger w={144} size="sm" aria-label={content.roleOf(name)}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles}
                          <SelectItem value="remove">{content.remove}</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Text variant="small" color="fgMuted">
                        {content.owner}
                      </Text>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
          <Box gap={3} borderTop pt={4}>
            <Text variant="small" weight="semibold" role="heading">
              {content.general}
            </Text>
            <Box row align="center" gap={3}>
              <Box row size={32} align="center" justify="center" radius="full" bg="muted">
                <Icon as={AccessIcon} size={16} />
              </Box>
              <Box flex>
                <Select value={access} onValueChange={(value) => setAccess(value as Access)}>
                  <SelectTrigger size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(content.access).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Text variant="caption" color="fgMuted" style={{ marginTop: 4 }}>
                  {content.accessText[access]}
                </Text>
              </Box>
            </Box>
            <CopyField aria-label={content.link} value={content.address} />
          </Box>
          <Text variant="caption" color="fgMuted" aria-live="polite">
            {message || null}
          </Text>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
