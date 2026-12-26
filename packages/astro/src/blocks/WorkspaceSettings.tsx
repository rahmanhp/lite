/** @jsxImportSource preact */
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";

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
    <div className="flex w-full max-w-160 flex-col gap-4">
      <Card className="gap-5 p-4 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-lg bg-inverse text-h4 font-semibold text-bg">
            {content.mark}
          </span>
          <div className="flex flex-col items-start gap-1.5">
            <Button size="sm" variant="secondary">
              {content.logo}
            </Button>
            <p className="text-caption text-fg-muted">{content.logoHint}</p>
          </div>
        </div>
        <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
          <Field>
            <FieldLabel>{content.name}</FieldLabel>
            <FieldControl>
              <Input autoComplete="organization" defaultValue={content.nameValue} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.address}</FieldLabel>
            <div className="flex items-center gap-2">
              <span className="text-small text-fg-muted">{content.prefix}</span>
              <FieldControl>
                <Input defaultValue={content.addressValue} autoCapitalize="none" spellcheck={false} className="min-w-0 flex-1" />
              </FieldControl>
            </div>
            <FieldMessage>{content.addressHint}</FieldMessage>
          </Field>
          <Field>
            <FieldLabel>{content.language}</FieldLabel>
            <Select defaultValue="en">
              <FieldControl>
                <SelectTrigger className="w-full">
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
          <Button type="submit" className="self-end">
            {content.save}
          </Button>
        </form>
      </Card>
      <Card className="flex-row flex-wrap items-center justify-between gap-4 border-danger p-4 sm:px-6">
        <div>
          <h3 className="text-small font-semibold">{content.danger}</h3>
          <p className="text-caption text-fg-muted">{content.dangerText}</p>
        </div>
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
    </div>
  );
}
