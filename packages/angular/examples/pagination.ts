import { Component } from "@angular/core";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

@Component({
  selector: "app-example",
  imports: [Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious],
  template: `
    <nav litePagination aria-label="Pagination">
      <ul litePaginationContent>
        <li litePaginationItem>
          <a litePaginationPrevious href="?page=1">Previous</a>
        </li>
        <li litePaginationItem>
          <a litePaginationLink href="?page=2" isActive>2</a>
        </li>
        <li litePaginationItem>
          <a litePaginationNext href="?page=3">Next</a>
        </li>
      </ul>
    </nav>
  `,
})
export class Example {}
