<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";

  let area = $state.raw<CropArea>();
</script>

<ImageCropper {src} round onCropChange={(next) => (area = next)} />
<Button onclick={async () => upload(await cropImage(src, area, 512))}>Use this photo</Button>
