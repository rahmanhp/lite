/** @jsxImportSource preact */
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Label } from "@/components/ui/label/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Switch } from "@/components/ui/switch/preact";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  nav: "Settings",
  sections: ["Profile", "Notifications", "Appearance", "Security", "Billing"],
  title: "Notifications",
  lead: "Choose what Lite tells you about.",
  toggles: [
    { label: "Product updates", text: "New components, kits and releases.", on: true },
    { label: "Comments", text: "When someone replies to you.", on: true },
    { label: "Weekly digest", text: "A summary every Monday.", on: false },
  ],
  language: "Email language",
  languageText: "Used for every message we send.",
  languages: { en: "English", id: "Bahasa Indonesia" },
  cancel: "Cancel",
  save: "Save changes",
} as const;
/** Settings with side navigation and grouped rows; the navigation moves above the form on narrow screens. */
export function AccountSettings() {
  return (
    <div className="w-full @container">
      <Card className="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-[12rem_1fr]">
        <nav aria-label={content.nav} className="min-w-0 border-b border-line bg-surface p-3 @sm:border-r @sm:border-b-0">
          <ul className="flex gap-1 overflow-x-auto @sm:flex-col">
            {content.sections.map((section) => (
              <li key={section}>
                <a
                  href="#"
                  aria-current={section === content.title ? "page" : undefined}
                  className={cn(
                    "block rounded-md px-3 py-2 text-small whitespace-nowrap text-fg-muted transition-colors hover:bg-muted hover:text-fg",
                    "aria-[current=page]:bg-bg aria-[current=page]:font-medium aria-[current=page]:text-fg",
                  )}
                >
                  {section}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <form className="flex min-w-0 flex-col p-4 @sm:p-6" onSubmit={(event) => event.preventDefault()}>
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
          <div className="mt-4 flex flex-col divide-y divide-line">
            {content.toggles.map((toggle, i) => (
              <div key={toggle.label} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <Label htmlFor={`settings-toggle-${i}`}>{toggle.label}</Label>
                  <p id={`settings-toggle-${i}-text`} className="text-caption text-fg-muted">
                    {toggle.text}
                  </p>
                </div>
                <Switch id={`settings-toggle-${i}`} defaultChecked={toggle.on} aria-describedby={`settings-toggle-${i}-text`} />
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <Label htmlFor="settings-language">{content.language}</Label>
                <p className="text-caption text-fg-muted">{content.languageText}</p>
              </div>
              <Select defaultValue="en">
                <SelectTrigger id="settings-language" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(content.languages).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <Button variant="ghost">{content.cancel}</Button>
            <Button type="submit">{content.save}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
