<script setup lang="ts">
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
</script>

<template>
  <FileUpload id="files" multiple title="Drop files here or browse" @files="upload($event)">
    <FileUploadItem name="report.pdf" detail="1.2 MB" remove-label="Remove report.pdf" @remove="remove" />
  </FileUpload>
</template>
