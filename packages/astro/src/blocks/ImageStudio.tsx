/** @jsxImportSource preact */
import { downloadSimpleStrokeIcon, sparkleStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import type { GeneratedImage } from "@/components/ui/image-generation/image-generation";
import { ImageGeneration } from "@/components/ui/image-generation/preact";
import { Label } from "@/components/ui/label/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { createIcon } from "@/lib/icon";

const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);
const DownloadSimpleStrokeIcon = createIcon(downloadSimpleStrokeIcon);

/** Stand-ins for real pictures, drawn as SVG so the example needs no files. */
const picture = (sky: string, sun: string, hills: [string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0h400v400H0z"/><circle cx="270" cy="150" r="44" fill="${sun}"/><path fill="${hills[0]}" d="M0 270Q100 190 210 260T400 230V400H0Z"/><path fill="${hills[1]}" d="M0 330Q120 270 230 320T400 300V400H0Z"/></svg>`,
  )}`;
/** Example content: replace it with your own. */
const content = {
  prompt: "Describe the picture",
  example: "Quiet hills for the cover of our yearly report",
  shape: "Shape",
  shapes: { "1/1": "Square", "4/3": "Wide", "3/4": "Tall" },
  style: "Style",
  styles: { flat: "Flat", paint: "Painted", photo: "Photo" },
  create: "Create 4 pictures",
  creating: "Creating",
  stop: "Stop",
  pick: "Pick one to go on with.",
  picked: (name: string) => `Picked: ${name}`,
  more: "Make more like it",
  download: "Download",
  images: [
    { id: "dawn", alt: "Hills at dawn", src: picture("#dfeaff", "#fff5ec", ["#6c9aff", "#0833af"]) },
    { id: "noon", alt: "Hills at noon", src: picture("#ecf9ff", "#fee4cf", ["#7bd38f", "#006c2f"]) },
    { id: "dusk", alt: "Hills at dusk", src: picture("#fbcba3", "#fff4f2", ["#ff9e93", "#660005"]) },
    { id: "night", alt: "Hills at night", src: picture("#02165a", "#dfeaff", ["#0d41da", "#052482"]) },
  ] as GeneratedImage[],
};
type Shape = keyof typeof content.shapes;
/** Pictures from a description: words, shape and style on one side, four results to pick from on the other. */
export function ImageStudio() {
  const [prompt, setPrompt] = useState(content.example);
  const [shape, setShape] = useState<Shape>("1/1");
  const [style, setStyle] = useState("flat");
  const [chosen, setChosen] = useState<string>();
  // How far the pictures are: 100 and up is done. The example plays it; use the progress of your model instead.
  const [progress, setProgress] = useState(160);
  const creating = progress < 160;

  useEffect(() => {
    if (!creating) return;
    const timer = setTimeout(() => setProgress(progress + 4), 100);
    return () => clearTimeout(timer);
  }, [creating, progress]);

  const create = () => {
    setChosen(undefined);
    setProgress(0);
  };
  const images = content.images.map((image, i): GeneratedImage => {
    const done = progress - i * 20;
    if (done >= 100) return { ...image, status: "done" };
    return { ...image, status: done > 0 ? "creating" : "waiting", progress: Math.max(0, done), src: done > 20 ? image.src : undefined };
  });
  const pick = content.images.find((image) => image.id === chosen);
  return (
    <div className="w-full max-w-220 @container">
      <div className="grid gap-6 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[14rem_1fr] sm:p-6">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (creating) setProgress(160);
            else create();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="image-studio-prompt">{content.prompt}</Label>
            <Textarea id="image-studio-prompt" rows={4} required value={prompt} onChange={(event) => setPrompt(event.currentTarget.value)} />
          </div>
          <div className="flex flex-col items-start gap-1.5">
            <p id="image-studio-shape" className="text-small font-medium">
              {content.shape}
            </p>
            <ToggleGroup
              type="single"
              size="sm"
              aria-labelledby="image-studio-shape"
              value={shape}
              disabled={creating}
              onValueChange={(value) => value && setShape(value as Shape)}
            >
              {Object.entries(content.shapes).map(([value, label]) => (
                <ToggleGroupItem key={value} value={value}>
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="flex flex-col items-start gap-1.5">
            <p id="image-studio-style" className="text-small font-medium">
              {content.style}
            </p>
            <ToggleGroup
              type="single"
              size="sm"
              aria-labelledby="image-studio-style"
              value={style}
              disabled={creating}
              onValueChange={(value) => value && setStyle(value)}
            >
              {Object.entries(content.styles).map(([value, label]) => (
                <ToggleGroupItem key={value} value={value}>
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <Button type="submit" variant={creating ? "secondary" : "primary"}>
            {!creating && <SparkleStrokeIcon aria-hidden="true" />}
            {creating ? content.stop : content.create}
          </Button>
        </form>
        <div className="flex min-w-0 flex-col gap-4">
          <ImageGeneration images={images} ratio={shape} value={chosen} onValueChange={creating ? undefined : setChosen} />
          <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-small text-fg-muted">
              {creating ? content.creating : pick ? content.picked(pick.alt) : content.pick}
            </p>
            {pick && !creating && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={create}>
                  {content.more}
                </Button>
                <Button size="sm" asChild>
                  <a href={pick.src} download={`${pick.id}.svg`}>
                    <DownloadSimpleStrokeIcon aria-hidden="true" />
                    {content.download}
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
