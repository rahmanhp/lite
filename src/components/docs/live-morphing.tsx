"use client";

import { Button } from "@/components/ui/button";
import {
  MorphingDialog,
  MorphingDialogBody,
  MorphingDialogContent,
  MorphingDialogPart,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/components/ui/morphing-dialog";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo } from "@/content/navigation-demo";

const c = navigationDemo.morph;
const picture = agentDemo.images.items[0];

/** A picture card that opens into its details. In a file of its own, because it loads the Motion library. */
export function MorphingDialogDemo() {
  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="w-64">
        <MorphingDialogPart name="picture">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself */}
          <img src={picture.src} alt="" className="aspect-[3/2] w-full object-cover" />
        </MorphingDialogPart>
        <div className="flex flex-col p-4">
          <MorphingDialogPart name="title" className="w-fit text-body font-medium">
            {c.name}
          </MorphingDialogPart>
          <span className="text-caption text-fg-muted">{c.place}</span>
        </div>
      </MorphingDialogTrigger>
      <MorphingDialogContent>
        <MorphingDialogPart name="picture" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
          <img src={picture.src} alt="" className="aspect-[3/2] w-full object-cover" />
        </MorphingDialogPart>
        <div className="flex flex-col gap-4 p-6">
          <MorphingDialogTitle>{c.name}</MorphingDialogTitle>
          <MorphingDialogBody className="flex flex-col items-start gap-4">
            <span>{c.text}</span>
            <Button size="sm" variant="secondary">
              {c.action}
            </Button>
          </MorphingDialogBody>
        </div>
      </MorphingDialogContent>
    </MorphingDialog>
  );
}
