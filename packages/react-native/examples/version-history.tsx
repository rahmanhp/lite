import { VersionHistory } from "@/components/ui/version-history";

<VersionHistory versions={versions} value={chosen} onValueChange={setChosen} onRestore={(version) => restore(version.id)} />
