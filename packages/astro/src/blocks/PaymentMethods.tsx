/** @jsxImportSource preact */
import { bankStrokeIcon, creditCardStrokeIcon, dotsThreeHorizontalStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { createIcon } from "@/lib/icon";

const PlusStrokeIcon = createIcon(plusStrokeIcon);
const BankStrokeIcon = createIcon(bankStrokeIcon);
const CreditCardStrokeIcon = createIcon(creditCardStrokeIcon);
const DotsThreeHorizontalStrokeIcon = createIcon(dotsThreeHorizontalStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Payment methods",
  lead: "We charge the default one on the first of each month.",
  add: "Add method",
  default: "Default",
  expiring: "Expires soon",
  more: (name: string) => `Actions for ${name}`,
  makeDefault: "Make default",
  update: "Update",
  remove: "Remove",
  changed: (name: string) => `${name} is now the default.`,
  removed: (name: string) => `${name} was removed.`,
  methods: [
    { id: "card-1", kind: "card", name: "Card ending in 4242", text: "Expires 08/2028", expiring: false },
    { id: "card-2", kind: "card", name: "Card ending in 1881", text: "Expires 01/2027", expiring: true },
    { id: "bank", kind: "bank", name: "Bank account ending in 6789", text: "Takes 2 to 3 days to arrive", expiring: false },
  ],
} as const;
/** Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default stays. */
export function PaymentMethods() {
  const [methods, setMethods] = useState<readonly (typeof content.methods)[number][]>(content.methods);
  const [main, setMain] = useState<string>(content.methods[0].id);
  const [message, setMessage] = useState("");
  return (
    <Card className="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
        <Button size="sm" variant="secondary">
          <PlusStrokeIcon aria-hidden="true" />
          {content.add}
        </Button>
      </div>
      <ul className="divide-y divide-line rounded-lg border border-line">
        {methods.map((method) => {
          const Icon = method.kind === "bank" ? BankStrokeIcon : CreditCardStrokeIcon;
          return (
            <li key={method.id} className="flex items-center gap-3 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-small font-medium">
                  {method.name}
                  {method.id === main && <Badge variant="secondary">{content.default}</Badge>}
                  {method.expiring && <Badge variant="warning">{content.expiring}</Badge>}
                </p>
                <p className="text-caption text-fg-muted">{method.text}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton size="sm" aria-label={content.more(method.name)}>
                    <DotsThreeHorizontalStrokeIcon />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>{content.update}</DropdownMenuItem>
                  {method.id !== main && (
                    <>
                      <DropdownMenuItem
                        onSelect={() => {
                          setMain(method.id);
                          setMessage(content.changed(method.name));
                        }}
                      >
                        {content.makeDefault}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        tone="danger"
                        onSelect={() => {
                          setMethods(methods.filter((other) => other.id !== method.id));
                          setMessage(content.removed(method.name));
                        }}
                      >
                        {content.remove}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ul>
      <p role="status" className="text-small text-fg-muted empty:hidden">
        {message || null}
      </p>
    </Card>
  );
}
