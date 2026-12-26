import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";

{/* `pick` opens the file picker, such as expo-document-picker */}
<FileUpload title="Choose files" onPick={pick}>
  <FileUploadItem name="report.pdf" detail="1.2 MB" onRemove={remove} />
</FileUpload>
