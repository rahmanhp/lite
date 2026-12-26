<script setup lang="ts">
import { CalendarStrokeIcon, DownloadStrokeIcon, PlusStrokeIcon, ShareStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { PageHeader, PageHeaderBack, PageHeaderMeta } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { navigationDemo as c } from "@/content/navigation-demo";

const { simple = false } = defineProps<{
  simple?: boolean;
}>();

const t = c.header;
</script>

<template>
  <PageHeader v-if="simple" as="h3" :title="t.invoice" :description="t.invoiceText">
    <template #nav
      ><PageHeaderBack as-child>
        <button type="button" class="cursor-pointer">{{ t.back }}</button>
      </PageHeaderBack></template
    >
    <template #status
      ><Badge variant="success">{{ t.paid }}</Badge></template
    >
    <template #actions
      ><Button variant="secondary"> <DownloadStrokeIcon aria-hidden="true" />{{ t.download }}</Button></template
    > </PageHeader
  ><Tabs v-else :default-value="t.tabs[0]" class="w-full">
    <PageHeader as="h3" :title="t.title" :description="t.description">
      <template #nav
        ><Breadcrumb :aria-label="t.crumbs.join(', ')">
          <BreadcrumbList>
            <template v-for="(crumb, i) in t.crumbs" :key="crumb">
              <BreadcrumbSeparator v-if="i > 0" />
              <BreadcrumbItem>
                <BreadcrumbLink as-child
                  ><button type="button" class="cursor-pointer">{{ crumb }}</button></BreadcrumbLink
                >
              </BreadcrumbItem>
            </template>
          </BreadcrumbList>
        </Breadcrumb></template
      >
      <template #status
        ><Badge variant="success">{{ t.status }}</Badge></template
      >
      <template #meta
        ><PageHeaderMeta> <CalendarStrokeIcon aria-hidden="true" />{{ t.due }}</PageHeaderMeta>
        <PageHeaderMeta> <UsersStrokeIcon aria-hidden="true" />{{ t.people }}</PageHeaderMeta></template
      >
      <template #actions
        ><Button variant="secondary"> <ShareStrokeIcon aria-hidden="true" />{{ t.share }}</Button>
        <Button> <PlusStrokeIcon aria-hidden="true" />{{ t.create }}</Button></template
      >
      <TabsList class="border-b-0">
        <TabsTrigger v-for="tab in t.tabs" :key="tab" :value="tab" :aria-controls="undefined">{{ tab }}</TabsTrigger>
      </TabsList>
    </PageHeader>
  </Tabs>
</template>
