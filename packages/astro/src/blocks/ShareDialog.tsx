/** @jsxImportSource preact */
import { globeSimpleStrokeIcon, lockStrokeIcon, shareStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { CopyField } from "@/components/ui/copy-field/preact";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog/preact";
import { PeoplePicker } from "@/components/ui/people-picker/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { createIcon } from "@/lib/icon";

const GlobeSimpleStrokeIcon = createIcon(globeSimpleStrokeIcon);
const LockStrokeIcon = createIcon(lockStrokeIcon);
const ShareStrokeIcon = createIcon(shareStrokeIcon);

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
    <Card className="w-full max-w-120 flex-row items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <h2 className="truncate text-small font-semibold">{content.file}</h2>
        <p className="truncate text-caption text-fg-muted">{content.fileText}</p>
      </div>
      <Dialog onOpenChange={() => setMessage("")}>
        <DialogTrigger asChild>
          <Button size="sm">
            <ShareStrokeIcon aria-hidden="true" />
            {content.open}
          </Button>
        </DialogTrigger>
        <DialogContent className="@container">
          <DialogHeader>
            <DialogTitle>{content.title}</DialogTitle>
            <DialogDescription>{content.text}</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (chosen.length === 0) return;
              setMembers([...members, ...chosen.map((id) => ({ id, role }))]);
              setMessage(content.invited(chosen.length));
              setChosen([]);
            }}
          >
            <PeoplePicker aria-label={content.add} placeholder={content.placeholder} people={free} value={chosen} onValueChange={setChosen} />
            <div className="flex justify-end gap-2">
              <Select value={role} onValueChange={(value) => setRole(value as Role)}>
                <SelectTrigger size="sm" aria-label={content.role} className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>{roles}</SelectContent>
              </Select>
              <Button type="submit" size="sm" disabled={chosen.length === 0}>
                {content.invite}
              </Button>
            </div>
          </form>
          <section aria-labelledby="share-dialog-who" className="flex flex-col gap-3">
            <h3 id="share-dialog-who" className="text-small font-semibold">
              {content.who}
            </h3>
            <ul className="flex flex-col gap-3">
              {[{ id: content.me, role: null }, ...members].map((member) => {
                const { name, detail } = person(member.id);
                return (
                  <li key={member.id} className="flex items-center gap-3">
                    <Avatar size={32}>
                      <AvatarFallback>{initials(name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-small font-medium">{name}</p>
                      <p className="truncate text-caption text-fg-muted">{detail}</p>
                    </div>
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
                        <SelectTrigger size="sm" aria-label={content.roleOf(name)} className="w-36 shrink-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles}
                          <SelectItem value="remove">{content.remove}</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-small text-fg-muted">{content.owner}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
          <section aria-labelledby="share-dialog-general" className="flex flex-col gap-3 border-t border-line pt-4">
            <h3 id="share-dialog-general" className="text-small font-semibold">
              {content.general}
            </h3>
            <div className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <AccessIcon aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <Select value={access} onValueChange={(value) => setAccess(value as Access)}>
                  <SelectTrigger size="sm" aria-labelledby="share-dialog-general" aria-describedby="share-dialog-access" className="w-full">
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
                <p id="share-dialog-access" className="mt-1 text-caption text-fg-muted">
                  {content.accessText[access]}
                </p>
              </div>
            </div>
            <CopyField aria-label={content.link} value={content.address} />
          </section>
          <p role="status" className="text-caption text-fg-muted empty:hidden">
            {message || null}
          </p>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
