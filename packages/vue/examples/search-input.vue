<script setup lang="ts">
import { SearchInput } from "@/components/ui/search-input";
</script>

<template>
  <SearchInput aria-label="Search orders" placeholder="Search orders" shortcut="/" @search="search" />
</template>
