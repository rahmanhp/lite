import { Component } from "@angular/core";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

@Component({
  selector: "app-example",
  imports: [Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator],
  template: `
    <nav liteBreadcrumb aria-label="Breadcrumb">
      <ol liteBreadcrumbList>
        <li liteBreadcrumbItem>
          <a liteBreadcrumbLink href="/">Home</a>
        </li>
        <li liteBreadcrumbSeparator></li>
        <li liteBreadcrumbItem>
          <span liteBreadcrumbPage>Settings</span>
        </li>
      </ol>
    </nav>
  `,
})
export class Example {}
