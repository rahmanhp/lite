import { ArrowUpCircleStrokeIcon, CheckStrokeIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "Update to keep going",
  text: "This version no longer works with our servers. Your work is saved and will be here after the update.",
  versions: "Version 4.2 to 5.0",
  news: "What is new",
  items: ["Projects open twice as fast", "Comments on any file", "Fixes for lost connections"],
  update: "Update now",
  size: "38 MB, takes about a minute",
  help: "Trouble updating?",
  support: "Get help",
} as const;

/** When an old version has to stop: why, that work is safe, what is new, and one action. */
export function UpdateRequired() {
  return (
    <Card className="w-full max-w-105 gap-5 p-6">
      <span className="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link">
        <ArrowUpCircleStrokeIcon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.text}</p>
      </div>
      <div className="flex flex-col gap-3 rounded-lg bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-small font-semibold">{content.news}</h3>
          <span className="text-caption text-fg-muted">{content.versions}</span>
        </div>
        <ul className="flex flex-col gap-2">
          {content.items.map((item) => (
            <li key={item} className="flex items-center gap-2 text-small">
              <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-success" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 text-center">
        <Button className="w-full">{content.update}</Button>
        <p className="text-caption text-fg-muted">{content.size}</p>
      </div>
      <p className="text-center text-caption text-fg-muted">
        {content.help} <Link href="#" className="text-caption">{content.support}</Link>
      </p>
    </Card>
  );
}
