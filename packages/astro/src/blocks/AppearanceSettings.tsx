/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Card } from "@/components/ui/card/preact";
import { Label } from "@/components/ui/label/preact";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group/preact";
import { Switch } from "@/components/ui/switch/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Appearance",
  lead: "How the app looks on this device.",
  theme: "Theme",
  themes: { system: "System", light: "Light", dark: "Dark" },
  size: "Text size",
  sizes: { small: "Small", default: "Default", large: "Large" },
  density: "Compact lists",
  densityText: "Fit more rows on the screen.",
  preview: "Preview",
  rows: [
    { title: "Website redesign", text: "Due 12 January" },
    { title: "Mobile app", text: "Due 3 February" },
  ],
} as const;
const SIZE = { small: "text-caption", default: "text-small", large: "text-body" } as const;
type Size = keyof typeof SIZE;
/** Theme, text size and density, with a preview that follows each choice before it is used. */
export function AppearanceSettings() {
  const [size, setSize] = useState<Size>("default");
  const [compact, setCompact] = useState(false);
  return (
    <Card className="w-full max-w-160 gap-6 p-4 @container sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex flex-col gap-2">
        <p id="appearance-theme" className="text-small font-medium">
          {content.theme}
        </p>
        <RadioGroup defaultValue="system" aria-labelledby="appearance-theme" className="grid-cols-1 @min-[24rem]:grid-cols-3">
          {Object.entries(content.themes).map(([value, label]) => (
            <Label
              key={value}
              htmlFor={`appearance-${value}`}
              className="flex cursor-pointer flex-col items-stretch gap-3 rounded-lg border border-line p-2 font-regular transition-colors hover:bg-muted has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-primary"
            >
              <ThemePicture theme={value} />
              <span className="flex items-center gap-2 px-1 pb-1">
                <RadioGroupItem id={`appearance-${value}`} value={value} />
                {label}
              </span>
            </Label>
          ))}
        </RadioGroup>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id="appearance-size" className="text-small font-medium">
          {content.size}
        </p>
        <ToggleGroup type="single" size="sm" value={size} onValueChange={(value) => value && setSize(value as Size)} aria-labelledby="appearance-size">
          {Object.entries(content.sizes).map(([value, label]) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="appearance-compact">{content.density}</Label>
          <p id="appearance-compact-text" className="text-caption text-fg-muted">
            {content.densityText}
          </p>
        </div>
        <Switch id="appearance-compact" checked={compact} onCheckedChange={setCompact} aria-describedby="appearance-compact-text" />
      </div>
      <section aria-label={content.preview} className="overflow-hidden rounded-lg border border-line">
        <p className="border-b border-line bg-surface px-4 py-2 text-caption text-fg-muted">{content.preview}</p>
        <ul className={cn("divide-y divide-line", SIZE[size])}>
          {content.rows.map((row) => (
            <li key={row.title} className={cn("flex justify-between gap-3 px-4 transition-[padding]", compact ? "py-1.5" : "py-3")}>
              <span className="font-medium">{row.title}</span>
              <span className="text-fg-muted">{row.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
/** A small window in Light, Dark, or half of each. `inverse` is dark in Light and light in Dark, so the pictures stay the same in both. */
function ThemePicture({ theme }: { theme: string }) {
  return (
    <span aria-hidden="true" className="flex h-16 overflow-hidden rounded-md border border-line">
      {(theme === "system" ? ["light", "dark"] : [theme]).map((mode) => (
        <span
          key={mode}
          className={cn("flex min-w-0 flex-1 flex-col gap-1.5 p-2", mode === "light" ? "bg-bg text-fg dark:bg-inverse dark:text-bg" : "bg-inverse text-bg dark:bg-bg dark:text-fg")}
        >
          <span className="h-1.5 w-2/3 rounded-full bg-current" />
          <span className="h-1.5 w-full rounded-full bg-current opacity-25" />
          <span className="mt-auto h-3 w-6 rounded-sm bg-primary" />
        </span>
      ))}
    </span>
  );
}
