import { DownloadSimpleStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { ImageGeneration, type GeneratedImage } from "@/components/ui/image-generation";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Stand-ins for your own pictures. */
const picture = (name: string) => `https://litedesignsystem.vercel.app/demo/${name}.png`;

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
    { id: "dawn", alt: "Hills at dawn", src: picture("hills-morning") },
    { id: "noon", alt: "Hills at noon", src: picture("hills-noon") },
    { id: "dusk", alt: "Hills at dusk", src: picture("hills-evening") },
    { id: "night", alt: "Hills at night", src: picture("hills-night") },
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
    <Box w="100%" maxW={880}>
      <Box gap={6} radius="card" border bg="bg" p={4}>
        <Box gap={5}>
          <Field gap={1.5}>
            <FieldLabel>{content.prompt}</FieldLabel>
            <Textarea rows={4} value={prompt} onValueChange={(value) => setPrompt(value)} />
          </Field>
          <Box align="start" gap={1.5}>
            <Text variant="small" weight="medium">
              {content.shape}
            </Text>
            <ToggleGroup size="sm" value={shape} disabled={creating} onValueChange={(value) => value && setShape(value as Shape)}>
              {Object.entries(content.shapes).map(([value, label]) => (
                <ToggleGroupItem key={value} value={value}>
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Box>
          <Box align="start" gap={1.5}>
            <Text variant="small" weight="medium">
              {content.style}
            </Text>
            <ToggleGroup size="sm" value={style} disabled={creating} onValueChange={(value) => value && setStyle(value)}>
              {Object.entries(content.styles).map(([value, label]) => (
                <ToggleGroupItem key={value} value={value}>
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Box>
          <Button
            variant={creating ? "secondary" : "primary"}
            onPress={() => {
              if (creating) setProgress(160);
              else create();
            }}
          >
            {!creating && <SparkleStrokeIcon />}
            {creating ? content.stop : content.create}
          </Button>
        </Box>
        <Box shrink gap={4}>
          <ImageGeneration images={images} ratio={shape} value={chosen} onValueChange={creating ? undefined : setChosen} />
          <Box row minH={36} wrap align="center" justify="between" gap={3}>
            <Text variant="small" color="fgMuted" aria-live="polite">
              {creating ? content.creating : pick ? content.picked(pick.alt) : content.pick}
            </Text>
            {pick && !creating && (
              <Box row wrap gap={2} shrink>
                <Button size="sm" variant="secondary" onPress={create}>
                  {content.more}
                </Button>
                <Button size="sm">
                  <DownloadSimpleStrokeIcon />
                  {content.download}
                </Button>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
