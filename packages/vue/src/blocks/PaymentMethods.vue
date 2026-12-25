<script setup lang="ts">
import { BankStrokeIcon, CreditCardStrokeIcon, DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";

/** Example content: replace it with your own. */
const content = {
  title: "Payment methods",
  lead: "We charge the default one on the first of each month.",
  add: "Add method",
  default: "Default",
  expiring: "Expires soon",
  more: (name: string) => `Actions for ${name}`,
  makeDefault: "Make default",
  update: "Update",
  remove: "Remove",
  changed: (name: string) => `${name} is now the default.`,
  removed: (name: string) => `${name} was removed.`,
  methods: [
    { id: "card-1", kind: "card", name: "Card ending in 4242", text: "Expires 08/2028", expiring: false },
    { id: "card-2", kind: "card", name: "Card ending in 1881", text: "Expires 01/2027", expiring: true },
    { id: "bank", kind: "bank", name: "Bank account ending in 6789", text: "Takes 2 to 3 days to arrive", expiring: false },
  ],
} as const;

/** Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default stays. */

const methods = shallowRef<readonly (typeof content.methods)[number][]>(content.methods);
const main = ref<string>(content.methods[0].id);
const message = ref("");
</script>

<template>
  <Card class="w-full max-w-160 gap-4 p-4 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <Button size="sm" variant="secondary"> <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button>
    </div>
    <ul class="divide-y divide-line rounded-lg border border-line">
      <li v-for="method in methods" :key="method.id" class="flex items-center gap-3 p-4">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
          <component :is="method.kind === 'bank' ? BankStrokeIcon : CreditCardStrokeIcon" aria-hidden="true" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-2 text-small font-medium">
            {{ method.name }}<Badge v-if="method.id === main" variant="secondary">{{ content.default }}</Badge>
            <Badge v-if="method.expiring" variant="warning">{{ content.expiring }}</Badge>
          </p>
          <p class="text-caption text-fg-muted">{{ method.text }}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <IconButton size="sm" :aria-label="content.more(method.name)">
              <DotsThreeHorizontalStrokeIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>{{ content.update }}</DropdownMenuItem>
            <template v-if="method.id !== main">
              <DropdownMenuItem
                @select="
                  () => {
                    main = method.id;
                    message = content.changed(method.name);
                  }
                "
                >{{ content.makeDefault }}</DropdownMenuItem
              >
              <DropdownMenuItem
                tone="danger"
                @select="
                  () => {
                    methods = methods.filter((other) => other.id !== method.id);
                    message = content.removed(method.name);
                  }
                "
                >{{ content.remove }}</DropdownMenuItem
              >
            </template>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    </ul>
    <p role="status" class="text-small text-fg-muted empty:hidden">{{ message || null }}</p>
  </Card>
</template>
