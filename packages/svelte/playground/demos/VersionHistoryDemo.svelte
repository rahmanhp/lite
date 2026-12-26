<script lang="ts">
  import { fill } from "@/components/ui/input-utils";
  import { VersionHistory } from "@/components/ui/version-history";
  import { dataDemo as c } from "@/content/data-demo";

  let value = $state<string>(c.versions.list[0].id);
  let restored = $state("");
  const versions = c.versions.list.map((item) => ({ ...item, authors: [...item.authors] }));
  const chosen = $derived(versions.find((item) => item.id === value));
  const nameOf = (item: (typeof versions)[number]) => ("name" in item ? item.name : `${item.day}, ${item.time}`);
</script>

<div class="flex w-full max-w-88 flex-col gap-3">
  <VersionHistory
    {versions}
    {value}
    onValueChange={(id) => {
      value = id;
      restored = "";
    }}
    onRestore={(version) => {
      const item = versions.find((other) => other.id === version.id);
      if (item) restored = nameOf(item);
    }}
  />
  <p role="status" class="text-small text-fg-muted">
    {restored ? fill(c.versions.restored, { name: restored }) : chosen && fill(c.versions.preview, { name: nameOf(chosen) })}
  </p>
</div>
