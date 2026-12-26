<script setup lang="ts">
import {
  MorphingDialog,
  MorphingDialogBody,
  MorphingDialogContent,
  MorphingDialogPart,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/components/ui/morphing-dialog";
</script>

<template>
  <MorphingDialog>
    <MorphingDialogTrigger>
      <MorphingDialogPart name="picture">
        <img :src="src" alt="" />
      </MorphingDialogPart>
      <MorphingDialogPart name="title">Hills at dawn</MorphingDialogPart>
    </MorphingDialogTrigger>
    <MorphingDialogContent>
      <MorphingDialogPart name="picture">
        <img :src="src" alt="" />
      </MorphingDialogPart>
      <MorphingDialogTitle>Hills at dawn</MorphingDialogTitle>
      <MorphingDialogBody>…</MorphingDialogBody>
    </MorphingDialogContent>
  </MorphingDialog>
</template>
