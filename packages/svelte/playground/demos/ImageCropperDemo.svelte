<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";
  import { agentDemo } from "@/content/agent-demo";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  let { cover = false }: { cover?: boolean } = $props();

  let area = $state.raw<CropArea>();
  let result = $state("");
  $effect(() => () => URL.revokeObjectURL(result));
  const picture = $derived(agentDemo.images.items[cover ? 2 : 0]);
</script>

<div class="flex w-full max-w-120 flex-col items-center gap-4">
  <ImageCropper src={picture.src} aspect={cover ? 16 / 9 : 1} round={!cover} onCropChange={(next) => (area = next)} />
  <div class="flex min-h-16 items-center gap-4">
    <Button onclick={() => area && void cropImage(picture.src, area, 320).then((blob) => (result = URL.createObjectURL(blob)))}>
      {c.cropper.save}
    </Button>
    {#if result}
      <img src={result} alt={c.cropper.cropped} class={cn("h-16 animate-spring-in", cover ? "rounded-md" : "rounded-full")} />
    {/if}
  </div>
</div>
