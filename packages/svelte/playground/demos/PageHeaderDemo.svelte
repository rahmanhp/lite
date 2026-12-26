<script lang="ts">
  import { cn } from "@/lib/cn";
  import { CalendarStrokeIcon, DownloadStrokeIcon, PlusStrokeIcon, ShareStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
  import { Button } from "@/components/ui/button";
  import { PageHeader, PageHeaderBack, PageHeaderMeta } from "@/components/ui/page-header";
  import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { simple = false }: { simple?: boolean } = $props();

  const h = c.header;
</script>

{#if simple}
  <PageHeader as="h3" title={h.invoice} description={h.invoiceText}>
    {#snippet nav()}
      <PageHeaderBack>
        {h.back}
        {#snippet child({ props, children })}
          <button {...props} type="button" class={cn(props.class as string, "cursor-pointer")}>{@render children()}</button>
        {/snippet}
      </PageHeaderBack>
    {/snippet}
    {#snippet status()}
      <Badge variant="success">
        {h.paid}
      </Badge>
    {/snippet}
    {#snippet actions()}
      <Button variant="secondary">
        <DownloadStrokeIcon aria-hidden="true" />
        {h.download}
      </Button>
    {/snippet}
  </PageHeader>
{:else}
  <Tabs defaultValue={h.tabs[0]} class="w-full">
    <PageHeader as="h3" title={h.title} description={h.description}>
      {#snippet nav()}
        <Breadcrumb aria-label={h.crumbs.join(", ")}>
          <BreadcrumbList>
            {#each h.crumbs as crumb, i (`${crumb}-line`)}
              {#snippet nav()}
                <BreadcrumbSeparator />
              {/snippet}
              {#snippet nav2()}
                <BreadcrumbItem>
                  <BreadcrumbLink>
                    {#snippet child({ props })}
                      <button {...props} type="button" class={cn(props.class as string, "cursor-pointer")}>{crumb}</button>
                    {/snippet}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              {/snippet}{#if i > 0}{@render nav()}{/if}{@render nav2()}
            {/each}
          </BreadcrumbList>
        </Breadcrumb>
      {/snippet}
      {#snippet status()}
        <Badge variant="success">
          {h.status}
        </Badge>
      {/snippet}
      {#snippet meta()}
        <PageHeaderMeta>
          <CalendarStrokeIcon aria-hidden="true" />
          {h.due}
        </PageHeaderMeta>
        <PageHeaderMeta>
          <UsersStrokeIcon aria-hidden="true" />
          {h.people}
        </PageHeaderMeta>
      {/snippet}
      {#snippet actions()}
        <Button variant="secondary">
          <ShareStrokeIcon aria-hidden="true" />
          {h.share}
        </Button>
        <Button>
          <PlusStrokeIcon aria-hidden="true" />
          {h.create}
        </Button>
      {/snippet}
      <TabsList class="border-b-0">
        {#each h.tabs as tab (tab)}
          <TabsTrigger value={tab} aria-controls={undefined}>
            {tab}
          </TabsTrigger>
        {/each}
      </TabsList>
    </PageHeader>
  </Tabs>
{/if}
