"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { blocks } from "@/content/blocks";
import { cn } from "@/lib/cn";

const t = blocks.settings;

/** Settings with side navigation and grouped rows; the navigation moves above the form on narrow screens. */
export function AccountSettings() {
  return (
    <div className="w-full @container">
      <Card className="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-[12rem_1fr]">
        <nav aria-label={t.nav} className="min-w-0 border-b border-line bg-surface p-3 @sm:border-r @sm:border-b-0">
          <ul className="flex gap-1 overflow-x-auto @sm:flex-col">
            {t.sections.map((section) => (
              <li key={section}>
                <a
                  href="#"
                  aria-current={section === t.title ? "page" : undefined}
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
          <h2 className="text-h5 font-semibold">{t.title}</h2>
          <p className="text-small text-fg-muted">{t.lead}</p>
          <div className="mt-4 flex flex-col divide-y divide-line">
            {t.toggles.map((toggle, i) => (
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
                <Label htmlFor="settings-language">{t.language}</Label>
                <p className="text-caption text-fg-muted">{t.languageText}</p>
              </div>
              <Select defaultValue="en">
                <SelectTrigger id="settings-language" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(t.languages).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <Button variant="ghost">{t.cancel}</Button>
            <Button type="submit">{t.save}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
