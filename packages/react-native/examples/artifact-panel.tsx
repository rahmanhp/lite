import { ArtifactPanel } from "@/components/ui/artifact-panel";

<ArtifactPanel
  title="Welcome page"
  preview={<Page />}
  code={source}
  version={version}
  versions={3}
  onVersionChange={setVersion}
  onClose={close}
/>
