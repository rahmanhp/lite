/** @jsxImportSource preact */
import { checkStrokeIcon, plusStrokeIcon, signOutStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Card } from "@/components/ui/card/preact";
import { Separator } from "@/components/ui/separator/preact";
import { createIcon } from "@/lib/icon";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);
const SignOutStrokeIcon = createIcon(signOutStrokeIcon);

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
    <Card className="w-full max-w-90 gap-1 p-2">
      <h2 className="px-3 py-2 text-caption font-medium text-fg-muted">{content.title}</h2>
      <ul className="flex flex-col gap-0.5">
        {content.accounts.map((account) => {
          const active = account.email === current;
          return (
            <li key={account.email}>
              <button type="button" aria-current={active || undefined} onClick={() => setCurrent(account.email)} className={row}>
                <Avatar aria-hidden="true">
                  <AvatarFallback>{account.initials}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{account.name}</span>
                  <span className="block truncate text-caption text-fg-muted">{account.email}</span>
                </span>
                {active ? (
                  <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-link" />
                ) : (
                  account.signedOut && <Badge variant="secondary">{content.signedOut}</Badge>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Separator className="my-1" />
      <button type="button" className={row}>
        <PlusStrokeIcon aria-hidden="true" className="mx-2 size-4 shrink-0 text-fg-muted" />
        {content.add}
      </button>
      <button type="button" className={row}>
        <SignOutStrokeIcon aria-hidden="true" className="mx-2 size-4 shrink-0 text-fg-muted" />
        {content.signOut}
      </button>
    </Card>
  );
}
