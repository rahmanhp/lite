"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Globe } from "@/components/ui/globe";
import { TextMorph } from "@/components/ui/text-morph";
import { effectsDemo as c } from "@/content/effects-demo";

/** The demos that load a library (Motion, cobe). In a file of their own, so no other page pays for them. */

export function TextMorphDemo({ button = false }: { button?: boolean }) {
  const [step, setStep] = useState(0);
  const next = () => setStep((step + 1) % 3);
  if (button)
    return (
      <Button onClick={next} className="min-w-24">
        <TextMorph>{c.morph[step]}</TextMorph>
      </Button>
    );
  return (
    <div className="flex flex-col items-center gap-6">
      <TextMorph as="p" className="text-display-section-mobile sm:text-display-section-tablet">
        {c.morphLines[step]}
      </TextMorph>
      <Button variant="secondary" size="sm" onClick={next}>
        {c.change}
      </Button>
    </div>
  );
}

const JAKARTA: [number, number] = [-6.2, 106.8];
const OTHERS: [number, number][] = [
  [1.35, 103.8],
  [35.7, 139.7],
  [52.5, 13.4],
  [30.3, -97.7],
];
const MARKERS = [{ location: JAKARTA, size: 0.07 }, ...OTHERS.map((location) => ({ location, size: 0.04 }))];
const ARCS = OTHERS.map((to) => ({ from: JAKARTA, to }));

export function GlobeDemo({ still = false }: { still?: boolean }) {
  return <Globe aria-label={c.globe} markers={MARKERS} arcs={still ? undefined : ARCS} speed={still ? 0 : 1} className={still ? "max-w-60" : "max-w-100"} />;
}
