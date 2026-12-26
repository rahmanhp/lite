/** @jsxImportSource preact */
import { checkCircleStrokeIcon, keyStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { CopyField } from "@/components/ui/copy-field/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { createIcon } from "@/lib/icon";

const PlusStrokeIcon = createIcon(plusStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);
const KeyStrokeIcon = createIcon(keyStrokeIcon);

type Access = "read" | "write";
type Key = { id: string; name: string; end: string; access: Access; used: string };
/** Example content: replace it with your own. */
const content = {
  title: "API keys",
  lead: "A key lets other software work with your account. Use a separate one for each place.",
  create: "Create key",
  name: "Name",
  namePlaceholder: "Where you will use it, such as Website",
  access: "Access",
  levels: { read: "Read only", write: "Read and write" } as Record<Access, string>,
  save: "Create",
  cancel: "Cancel",
  ready: (name: string) => `${name} is ready`,
  once: "Copy the key now. For your safety it is shown only this time.",
  key: "New key",
  /** Make the key on your server. This one is an example. */
  secret: "lite_example_7Qm2vX9cTb4LpR8s",
  end: "8s",
  done: "I have copied it",
  list: "Your keys",
  never: "Not used yet",
  remove: "Remove",
  removeName: (name: string) => `Remove ${name}`,
  ask: (name: string) => `Remove ${name}?`,
  askText: "Software that uses this key stops working at once. This cannot be undone.",
  keep: "Keep it",
  empty: "You have no keys yet.",
  keys: [
    { id: "website", name: "Website", end: "4kQd", access: "read", used: "Used 5 minutes ago" },
    { id: "backup", name: "Nightly backup", end: "p0Wz", access: "write", used: "Used last night" },
    { id: "old", name: "Old mobile app", end: "9hTs", access: "write", used: "Last used 14 August" },
  ] as Key[],
};
/** Keys for other software: create one, copy it the one time it is shown, and remove the ones nobody uses. */
export function ApiKeys() {
  const [keys, setKeys] = useState(content.keys);
  const [creating, setCreating] = useState(false);
  const [fresh, setFresh] = useState("");
  const count = useRef(0);
  const create = useRef<HTMLButtonElement>(null);
  return (
    <div className="w-full max-w-180 @container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="mt-1 text-small text-fg-muted">{content.lead}</p>
        </div>
        <Button
          ref={create}
          size="sm"
          disabled={creating}
          onClick={() => {
            setCreating(true);
            setFresh("");
          }}
        >
          <PlusStrokeIcon aria-hidden="true" />
          {content.create}
        </Button>
      </div>
      {creating && (
        <form
          className="mt-5 grid gap-4 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[1fr_11rem]"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name"));
            count.current += 1;
            setKeys([{ id: `key-${count.current}`, name, end: content.end, access: data.get("access") as Access, used: content.never }, ...keys]);
            setFresh(name);
            setCreating(false);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="api-keys-name">{content.name}</Label>
            <Input id="api-keys-name" name="name" required autoFocus autoComplete="off" placeholder={content.namePlaceholder} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="api-keys-access">{content.access}</Label>
            <Select name="access" defaultValue="read">
              <SelectTrigger id="api-keys-access" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(content.levels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 @min-[34rem]:col-span-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setCreating(false)}>
              {content.cancel}
            </Button>
            <Button type="submit" size="sm">
              {content.save}
            </Button>
          </div>
        </form>
      )}
      {fresh && (
        <section aria-labelledby="api-keys-ready" className="mt-5 flex flex-col gap-3 rounded-lg border border-line bg-bg p-4">
          <div role="status" className="flex gap-3">
            <CheckCircleStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-success" />
            <div>
              <h3 id="api-keys-ready" className="text-small font-semibold">
                {content.ready(fresh)}
              </h3>
              <p className="text-small text-fg-muted">{content.once}</p>
            </div>
          </div>
          <CopyField aria-label={content.key} value={content.secret} />
          <Button
            size="sm"
            variant="secondary"
            className="self-end"
            onClick={() => {
              setFresh("");
              create.current?.focus();
            }}
          >
            {content.done}
          </Button>
        </section>
      )}
      {keys.length > 0 ? (
        <ul aria-label={content.list} className="mt-5 divide-y divide-line rounded-lg border border-line bg-bg">
          {keys.map((key) => (
            <li key={key.id} className="flex items-center gap-3 p-4">
              <span className="hidden size-9 shrink-0 items-center justify-center rounded-md bg-muted @min-[30rem]:flex">
                <KeyStrokeIcon aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium">
                  {key.name}
                  <Badge variant="secondary">{content.levels[key.access]}</Badge>
                </p>
                <p className="mt-0.5 text-caption text-fg-muted">
                  <code className="font-mono">…{key.end}</code> · {key.used}
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" aria-label={content.removeName(key.name)}>
                    {content.remove}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogTitle>{content.ask(key.name)}</AlertDialogTitle>
                  <AlertDialogDescription>{content.askText}</AlertDialogDescription>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{content.keep}</AlertDialogCancel>
                    <AlertDialogAction tone="destructive" onClick={() => setKeys(keys.filter((other) => other.id !== key.id))}>
                      {content.remove}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{content.empty}</p>
      )}
    </div>
  );
}
