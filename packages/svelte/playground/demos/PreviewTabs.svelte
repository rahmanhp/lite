<script lang="ts">
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
  import { s, TAB_KEYS } from "./navigation";

  let { variant }: { variant: "line" | "pill" } = $props();
</script>

<Tabs defaultValue="overview" class="w-full max-w-120">
  <TabsList {variant} aria-label={`${s.tabs.label} (${s.tabs.types[variant]})`}>
    {#each TAB_KEYS as key (key)}
      <TabsTrigger value={key}>
        {s.tabs.items[key]}
      </TabsTrigger>
    {/each}
  </TabsList>
  {#each TAB_KEYS as key (key)}
    <TabsContent value={key} class="text-small text-fg-muted">
      {s.tabs.panels[key]}
    </TabsContent>
  {/each}
</Tabs>
