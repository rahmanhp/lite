import { CheckCircleIcon, ChevronRightIcon, PlusIcon } from "lite-icons-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { blocks } from "@/content/blocks";

const t = blocks.checklist;
const done = t.items.filter((item) => item.done).length;

/** What is done and what is next, with progress at the top and the open steps as links. */
export function Checklist() {
  return (
    <Card className="w-full max-w-130 gap-5 p-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-h5 font-semibold">{t.title}</h2>
        <Progress value={(done / t.items.length) * 100} aria-label={t.progress(done, t.items.length)} className="max-w-60" />
        <p className="text-small text-fg-muted">{t.progress(done, t.items.length)}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {t.items.map((item) =>
          item.done ? (
            <li key={item.title} className="flex items-start gap-3 px-3 py-2">
              <CheckCircleIcon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-success" />
              <div>
                <p className="text-small font-medium">{item.title}</p>
                <p className="text-caption text-fg-muted">{t.done}</p>
              </div>
            </li>
          ) : (
            <li key={item.title}>
              <a href="#" className="flex items-center gap-3 rounded-md border border-line px-3 py-2.5 transition-colors hover:bg-muted">
                <PlusIcon aria-hidden="true" className="size-4.5 shrink-0 text-fg-muted" />
                <span className="flex-1">
                  <span className="block text-small font-medium">{item.title}</span>
                  <span className="block text-caption text-fg-muted">{item.text}</span>
                </span>
                <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
              </a>
            </li>
          ),
        )}
      </ul>
    </Card>
  );
}
