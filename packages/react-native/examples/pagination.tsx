import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

<Pagination aria-label="Pagination">
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious>Previous</PaginationPrevious>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink isActive>2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationNext>Next</PaginationNext>
    </PaginationItem>
  </PaginationContent>
</Pagination>
