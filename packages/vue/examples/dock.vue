<script setup lang="ts">
import { HomeStrokeIcon } from "@liteds/icons-vue";
import { Dock, DockItem } from "@/components/ui/dock";
import { Link } from "@/components/ui/link";
</script>

<template>
  <Dock aria-label="Apps" class="fixed bottom-4 left-1/2 -translate-x-1/2">
    <DockItem as-child label="Home" active>
      <Link href="/">
        <HomeStrokeIcon aria-hidden="true" />
      </Link>
    </DockItem>
  </Dock>
</template>
