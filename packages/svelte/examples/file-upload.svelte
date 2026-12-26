<script lang="ts">
  import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
</script>

<FileUpload id="files" multiple title="Drop files here or browse" onFiles={(files) => upload(files)}>
  <FileUploadItem name="report.pdf" detail="1.2 MB" removeLabel="Remove report.pdf" onRemove={remove} />
</FileUpload>
