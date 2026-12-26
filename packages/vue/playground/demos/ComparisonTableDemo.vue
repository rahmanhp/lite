<script setup lang="ts">
import { h } from "vue";
import { Button } from "@/components/ui/button";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { dataDemo as c } from "@/content/data-demo";
</script>

<template>
  <ComparisonTable
    :caption="c.plans.caption"
    :columns="
      c.plans.columns.map((column) => ({
        ...column,
        badge: column.id === 'team' ? c.plans.popular : undefined,
        action: h(
          Button,
          {
            size: 'sm',
            variant: column.id === 'team' ? 'primary' : 'secondary',
            'aria-label': `${c.plans.choose} ${column.name}`,
            class: 'w-full',
          },
          () => [c.plans.choose],
        ),
      }))
    "
    :groups="c.plans.groups.map((group) => ({ ...group, rows: [...group.rows] }))"
  />
</template>
