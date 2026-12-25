<script setup lang="ts">
import { DownloadSimpleStrokeIcon, KeyStrokeIcon, SignInStrokeIcon, TrashStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { computed, h, ref, shallowRef, type VNodeChild } from "vue";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import type { DataTone } from "@/components/ui/data-utils";
import { FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { SearchInput } from "@/components/ui/search-input";

const dina = { id: "dina", name: "Dina Kusuma" };

const bima = { id: "bima", name: "Bima Surya" };

const nadia = { id: "nadia", name: "Nadia Lestari" };

/** Example content: replace it with your own. */
const content = {
  title: "Audit log",
  lead: "Who did what in this workspace. Entries stay for one year.",
  download: "Download CSV",
  search: "Search the log",
  filters: "Filter the log",
  kind: "Kind",
  kinds: { access: "Sign-in", people: "People", keys: "API keys", data: "Data" },
  person: "Person",
  found: (count: number) => (count === 1 ? "1 entry" : `${count} entries`),
  from: (place: string, address: string) => `From ${place}, IP address ${address}`,
  entries: [
    {
      id: "1",
      kind: "keys",
      person: dina,
      action: "created the API key “Website”",
      day: "Today",
      time: "10:24",
      address: "203.0.113.24",
      place: "Jakarta",
    },
    {
      id: "2",
      kind: "access",
      person: bima,
      action: "signed in with a passkey",
      day: "Today",
      time: "9:02",
      address: "203.0.113.87",
      place: "Bandung",
    },
    {
      id: "3",
      kind: "people",
      person: dina,
      action: "made Nadia Lestari an admin",
      day: "Yesterday",
      time: "16:40",
      address: "203.0.113.24",
      place: "Jakarta",
    },
    {
      id: "4",
      kind: "data",
      person: nadia,
      action: "deleted the project “Old site”",
      day: "Yesterday",
      time: "14:11",
      address: "198.51.100.7",
      place: "Surabaya",
    },
    {
      id: "5",
      kind: "access",
      person: nadia,
      action: "typed a wrong password three times",
      day: "Yesterday",
      time: "14:02",
      address: "198.51.100.7",
      place: "Surabaya",
    },
    {
      id: "6",
      kind: "people",
      person: bima,
      action: "invited Raka Putra",
      day: "Monday",
      time: "11:30",
      address: "203.0.113.87",
      place: "Bandung",
    },
  ] as { id: string; kind: Kind; person: typeof dina; action: string; day: string; time: string; address: string; place: string }[],
};

type Kind = "access" | "people" | "keys" | "data";

const ICONS: Record<Kind, { icon: VNodeChild; tone: DataTone }> = {
  access: { icon: h(SignInStrokeIcon), tone: "neutral" },
  people: { icon: h(UsersStrokeIcon), tone: "blue" },
  keys: { icon: h(KeyStrokeIcon), tone: "amber" },
  data: { icon: h(TrashStrokeIcon), tone: "red" },
};

/** What happened in a workspace, by day: search it, filter by kind and person, and see from where it was done. */

const query = ref("");
const kinds = shallowRef<string[]>([]);
const people = shallowRef<string[]>([]);
const entries = computed(() =>
  content.entries.filter(
    (entry) =>
      (kinds.value.length === 0 || kinds.value.includes(entry.kind)) &&
      (people.value.length === 0 || people.value.includes(entry.person.id)) &&
      `${entry.person.name} ${entry.action} ${entry.address} ${entry.place}`.toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
);
const filtered = computed(() => kinds.value.length + people.value.length > 0);
</script>

<template>
  <div class="flex w-full max-w-200 flex-col gap-4 @container">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <Button size="sm" variant="secondary"> <DownloadSimpleStrokeIcon aria-hidden="true" />{{ content.download }}</Button>
    </div>
    <SearchInput v-model="query" :aria-label="content.search" :placeholder="content.search" />
    <FilterChips
      :aria-label="content.filters"
      :on-clear="
        filtered
          ? () => {
              kinds = [];
              people = [];
            }
          : undefined
      "
    >
      <FilterChipMenu
        v-model="kinds"
        :label="content.kind"
        :options="Object.entries(content.kinds).map(([value, label]) => ({ value, label }))"
      />
      <FilterChipMenu
        v-model="people"
        :label="content.person"
        :options="[dina, bima, nadia].map((one) => ({ value: one.id, label: one.name }))"
      />
      <span role="status" class="ml-auto text-caption text-fg-muted">{{ content.found(entries.length) }}</span>
    </FilterChips>
    <div class="rounded-lg border border-line bg-bg p-5">
      <ActivityFeed
        :items="
          entries.map((entry) => ({
            ...entry,
            ...ICONS[entry.kind],
            detail: content.from(entry.place, entry.address),
          }))
        "
      />
    </div>
  </div>
</template>
