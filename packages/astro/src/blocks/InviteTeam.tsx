/** @jsxImportSource preact */
import { cancelStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Input } from "@/components/ui/input/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { createIcon } from "@/lib/icon";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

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
    <Card className="w-full max-w-130 gap-5 p-6 @container">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <ul ref={list} className="flex flex-col gap-3">
          {rows.map((row, i) => (
            <li key={row} className="flex flex-wrap items-center gap-2">
              <Input type="email" aria-label={content.email(i + 1)} placeholder={content.placeholder} className="w-full min-w-0 @min-[24rem]:w-auto @min-[24rem]:flex-1" />
              <Select defaultValue="editor">
                <SelectTrigger aria-label={content.role(i + 1)} className="flex-1 @min-[24rem]:w-28 @min-[24rem]:flex-none">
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
                <IconButton size="sm" aria-label={content.remove(i + 1)} className="shrink-0 text-fg-muted" onClick={() => remove(row)}>
                  <CancelStrokeIcon />
                </IconButton>
              )}
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" className="self-start text-link" onClick={add}>
          <PlusStrokeIcon aria-hidden="true" />
          {content.add}
        </Button>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost">{content.skip}</Button>
          <Button type="submit">{content.send}</Button>
        </div>
      </form>
    </Card>
  );
}
