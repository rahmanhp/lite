import { SparkleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  title: "Welcome to Lite, Rahman",
  lead: "Set up your workspace in three short steps. You can change everything later.",
  skip: "Skip for now",
  start: "Get started",
} as const;

/** The first screen after sign-up: one sentence about what comes next, and a way to skip it. */
export function Welcome() {
  return (
    <Card className="w-full max-w-120 items-center gap-5 p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-lg bg-muted text-link">
        <SparkleStrokeIcon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-body text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="ghost">{content.skip}</Button>
        <Button>{content.start}</Button>
      </div>
    </Card>
  );
}
