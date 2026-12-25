<script setup lang="ts">
import { ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  columns: { details: "Details", order: "Order", customer: "Customer", status: "Status", total: "Total" },
  toggle: (order: string) => `Items of ${order}`,
  items: "Items",
  statuses: { sent: "Sent", packing: "Packing" },
  orders: [
    {
      id: "LT-2041",
      customer: "Studio Biru",
      status: "packing",
      items: [
        { name: "Notebook, A5", count: 4, price: 12 },
        { name: "Pen, black", count: 10, price: 2 },
      ],
    },
    { id: "LT-2040", customer: "Kopi Nusantara", status: "sent", items: [{ name: "Poster, 50 by 70", count: 1, price: 35 }] },
    {
      id: "LT-2039",
      customer: "Rute Timur",
      status: "sent",
      items: [
        { name: "Sticker set", count: 3, price: 6 },
        { name: "Tote bag", count: 2, price: 18 },
      ],
    },
  ],
} as const;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** A table whose rows open to show what is inside, so the overview stays short. */

const open = shallowRef<readonly string[]>([content.orders[0].id]);
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead class="w-12">
          <span class="sr-only">{{ content.columns.details }}</span>
        </TableHead>
        <TableHead>{{ content.columns.order }}</TableHead>
        <TableHead>{{ content.columns.customer }}</TableHead>
        <TableHead>{{ content.columns.status }}</TableHead>
        <TableHead class="text-right">{{ content.columns.total }}</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <template v-for="order in content.orders" :key="order.id">
        <TableRow>
          <TableCell>
            <IconButton
              size="sm"
              :aria-label="content.toggle(order.id)"
              :aria-expanded="open.includes(order.id)"
              :aria-controls="open.includes(order.id) ? `items-${order.id}` : undefined"
              @click="open = open.includes(order.id) ? open.filter((id) => id !== order.id) : [...open, order.id]"
            >
              <ChevronRightStrokeIcon :class="cn('transition-transform', open.includes(order.id) && 'rotate-90')" />
            </IconButton>
          </TableCell>
          <TableCell class="font-medium">{{ order.id }}</TableCell>
          <TableCell class="text-fg-muted">{{ order.customer }}</TableCell>
          <TableCell>
            <Badge :variant="order.status === 'sent' ? 'success' : 'secondary'">{{ content.statuses[order.status] }}</Badge>
          </TableCell>
          <TableCell class="text-right tabular-nums">
            {{ money.format(order.items.reduce((sum, item) => sum + item.count * item.price, 0)) }}
          </TableCell>
        </TableRow>
        <TableRow v-if="open.includes(order.id)" :id="`items-${order.id}`" class="bg-surface hover:bg-surface">
          <TableCell />
          <TableCell :colspan="4">
            <ul :aria-label="content.items" class="flex flex-col gap-2 py-1">
              <li v-for="item in order.items" :key="item.name" class="flex justify-between gap-4">
                <span>
                  {{ item.name }}
                  <span class="text-fg-muted">× {{ item.count }}</span>
                </span>
                <span class="tabular-nums">{{ money.format(item.count * item.price) }}</span>
              </li>
            </ul>
          </TableCell>
        </TableRow>
      </template>
    </TableBody>
  </Table>
</template>
