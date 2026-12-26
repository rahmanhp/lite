<script setup lang="ts">
import { h } from "vue";
import { ActivityFeed } from "@/components/ui/activity-feed";

const items = [{ id: "1", person: ayu, action: ["commented on ", h("a", { href: "/plan" }, "Launch plan")], time: "9:41 AM", day: "Today" }];
</script>

<template>
  <ActivityFeed :items="items" />
</template>
