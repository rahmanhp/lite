<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
</script>

<template>
  <Pagination aria-label="Pagination">
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="?page=1">Previous</PaginationPrevious>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="?page=2" is-active>2</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="?page=3">Next</PaginationNext>
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</template>
