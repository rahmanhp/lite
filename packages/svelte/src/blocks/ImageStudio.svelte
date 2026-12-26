<script lang="ts">
  import { DownloadSimpleStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { type GeneratedImage, ImageGeneration } from "@/components/ui/image-generation";
  import { Label } from "@/components/ui/label";
  import { Textarea } from "@/components/ui/textarea";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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

  let prompt = $state(content.example);
  let shape = $state<Shape>("1/1");
  let style = $state("flat");
  let chosen = $state<string>();
  // How far the pictures are: 100 and up is done. The example plays it; use the progress of your model instead.
  let progress = $state(160);
  const creating = $derived(progress < 160);
  $effect(() => {
    if (!creating) return;
    const timer = setTimeout(() => (progress = progress + 4), 100);
    return () => clearTimeout(timer);
  });
  const create = () => {
    chosen = undefined;
    progress = 0;
  };
  const images = $derived(
    content.images.map((image, i): GeneratedImage => {
      const done = progress - i * 20;
      if (done >= 100) return { ...image, status: "done" };
      return { ...image, status: done > 0 ? "creating" : "waiting", progress: Math.max(0, done), src: done > 20 ? image.src : undefined };
    }),
  );
  const pick = $derived(content.images.find((image) => image.id === chosen));
</script>

<div class="w-full max-w-220 @container">
  <div class="grid gap-6 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[14rem_1fr] sm:p-6">
    <form
      class="flex flex-col gap-5"
      onsubmit={(event) => {
        event.preventDefault();
        if (creating) progress = 160;
        else create();
      }}
    >
      <div class="flex flex-col gap-1.5">
        <Label for="image-studio-prompt">
          {content.prompt}
        </Label>
        <Textarea id="image-studio-prompt" rows={4} required value={prompt} oninput={(event) => (prompt = event.currentTarget.value)} />
      </div>
      <div class="flex flex-col items-start gap-1.5">
        <p id="image-studio-shape" class="text-small font-medium">{content.shape}</p>
        <ToggleGroup
          type="single"
          size="sm"
          aria-labelledby="image-studio-shape"
          value={shape}
          disabled={creating}
          onValueChange={(value) => value && (shape = value as Shape)}
        >
          {#each Object.entries(content.shapes) as [value, label] (value)}
            <ToggleGroupItem {value}>
              {label}
            </ToggleGroupItem>
          {/each}
        </ToggleGroup>
      </div>
      <div class="flex flex-col items-start gap-1.5">
        <p id="image-studio-style" class="text-small font-medium">{content.style}</p>
        <ToggleGroup
          type="single"
          size="sm"
          aria-labelledby="image-studio-style"
          value={style}
          disabled={creating}
          onValueChange={(value) => value && (style = value)}
        >
          {#each Object.entries(content.styles) as [value, label] (value)}
            <ToggleGroupItem {value}>
              {label}
            </ToggleGroupItem>
          {/each}
        </ToggleGroup>
      </div>
      <Button type="submit" variant={creating ? "secondary" : "primary"}>
        {#if !creating}
          <SparkleStrokeIcon aria-hidden="true" />
        {/if}
        {creating ? content.stop : content.create}
      </Button>
    </form>
    <div class="flex min-w-0 flex-col gap-4">
      <ImageGeneration {images} ratio={shape} value={chosen} onValueChange={creating ? undefined : (next) => (chosen = next)} />
      <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p role="status" class="text-small text-fg-muted">{creating ? content.creating : pick ? content.picked(pick.alt) : content.pick}</p>
        {#if pick && !creating}
          <div class="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onclick={create}>
              {content.more}
            </Button>
            <Button size="sm">
              {#snippet child({ props })}
                <a {...props} href={pick.src} download={`${pick.id}.svg`}>
                  <DownloadSimpleStrokeIcon aria-hidden="true" />{content.download}
                </a>
              {/snippet}
            </Button>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
