<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";
</script>

<template>
  <PageHeader title="Invoice 1042">
    <template #nav><PageHeaderBack href="/invoices">All invoices</PageHeaderBack></template>
    <template #status><Badge variant="success">Paid</Badge></template>
    <template #actions><Button>Download</Button></template>
  </PageHeader>
</template>
