<script setup lang="ts">
import { HomeSolidIcon, HomeStrokeIcon } from "@liteds/icons-vue";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { Link } from "@/components/ui/link";
</script>

<template>
  <BottomTabBar aria-label="Main" class="md:hidden">
    <BottomTabBarItem as-child label="Home" active>
      <template #icon><HomeStrokeIcon /></template>
      <template #activeIcon><HomeSolidIcon /></template>
      <Link href="/" />
    </BottomTabBarItem>
  </BottomTabBar>
</template>
