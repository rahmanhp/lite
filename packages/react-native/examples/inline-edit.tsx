import { InlineEdit } from "@/components/ui/inline-edit";

<InlineEdit variant="h4" label="Project name" value={name} onSave={(next) => rename(next)} />
