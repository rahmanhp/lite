<script lang="ts">
  import {
    MorphingDialog,
    MorphingDialogBody,
    MorphingDialogContent,
    MorphingDialogPart,
    MorphingDialogTitle,
    MorphingDialogTrigger,
  } from "@/components/ui/morphing-dialog";
</script>

<MorphingDialog>
  <MorphingDialogTrigger>
    <MorphingDialogPart name="picture">
      <img {src} alt="" />
    </MorphingDialogPart>
    <MorphingDialogPart name="title">Hills at dawn</MorphingDialogPart>
  </MorphingDialogTrigger>
  <MorphingDialogContent>
    <MorphingDialogPart name="picture">
      <img {src} alt="" />
    </MorphingDialogPart>
    <MorphingDialogTitle>Hills at dawn</MorphingDialogTitle>
    <MorphingDialogBody>…</MorphingDialogBody>
  </MorphingDialogContent>
</MorphingDialog>
