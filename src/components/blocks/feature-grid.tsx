import { CodeStrokeIcon, ColorPaletteStrokeIcon, WheelchairStrokeIcon } from "@liteds/icons-react";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  items: [
    { title: "Themes built in", text: "Light and Dark from one set of tokens." },
    { title: "Accessible", text: "AA contrast and keyboard support." },
    { title: "Copy the code", text: "Own every component you use." },
  ],
} as const;
const ICONS = [ColorPaletteStrokeIcon, WheelchairStrokeIcon, CodeStrokeIcon];

/** Three features with an icon each: one column on phones, three side by side when there is room. */
export function FeatureGrid() {
  return (
    <div className="w-full @container">
      <ul className="grid gap-4 @sm:grid-cols-3">
        {content.items.map((item, i) => {
          const Icon = ICONS[i];
          return (
            <li key={item.title}>
              <Card className="h-full gap-2">
                <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-link">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-body font-semibold">{item.title}</h3>
                <p className="text-small text-fg-muted">{item.text}</p>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
