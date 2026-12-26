import { StackTrace } from "@/components/ui/stack-trace";

<StackTrace stack={error.stack} excerpt={{ start: 7, line: 9, code }} onOpen={(frame) => openInEditor(frame.file, frame.line)} />
