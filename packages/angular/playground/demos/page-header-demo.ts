import { booleanAttribute, Component, input } from "@angular/core";
import { calendarStrokeIcon, downloadStrokeIcon, plusStrokeIcon, shareStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { PageHeader, PageHeaderBack, PageHeaderMeta } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Icon } from "@/lib/icon";

const t = c.header;

@Component({
  selector: "app-page-header-demo",
  imports: [
    Badge,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
    Button,
    Icon,
    PageHeader,
    PageHeaderBack,
    PageHeaderMeta,
    Tabs,
    TabsList,
    TabsTrigger,
  ],
  host: { class: "contents" },
  template: `
    @if (simple()) {
      <header
        litePageHeader
        as="h3"
        [title]="t.invoice"
        [description]="t.invoiceText"
        [nav]="navContent"
        [status]="statusContent"
        [actions]="actionsContent"
      >
        <ng-template #navContent>
          <button litePageHeaderBack type="button" class="cursor-pointer">{{ t.back }}</button> </ng-template
        ><ng-template #statusContent>
          <span liteBadge variant="success">{{ t.paid }}</span> </ng-template
        ><ng-template #actionsContent>
          <button liteButton variant="secondary"><svg [liteIcon]="downloadStrokeIcon"></svg>{{ t.download }}</button>
        </ng-template>
      </header>
    } @else {
      <div liteTabs [value]="t.tabs[0]" class="w-full">
        <header
          litePageHeader
          as="h3"
          [title]="t.title"
          [description]="t.description"
          [nav]="navContent2"
          [status]="statusContent2"
          [meta]="metaContent"
          [actions]="actionsContent2"
        >
          <ng-template #navContent2>
            <nav liteBreadcrumb [aria-label]="t.crumbs.join(', ')">
              <ol liteBreadcrumbList>
                @for (crumb of t.crumbs; track crumb; let i = $index) {
                  @if (i > 0) {
                    <li liteBreadcrumbSeparator></li>
                  }
                  <li liteBreadcrumbItem>
                    <button liteBreadcrumbLink type="button" class="cursor-pointer">{{ crumb }}</button>
                  </li>
                }
              </ol>
            </nav> </ng-template
          ><ng-template #statusContent2>
            <span liteBadge variant="success">{{ t.status }}</span> </ng-template
          ><ng-template #metaContent>
            <span litePageHeaderMeta> <svg [liteIcon]="calendarStrokeIcon"></svg>{{ t.due }}</span>
            <span litePageHeaderMeta> <svg [liteIcon]="usersStrokeIcon"></svg>{{ t.people }}</span> </ng-template
          ><ng-template #actionsContent2>
            <button liteButton variant="secondary"><svg [liteIcon]="shareStrokeIcon"></svg>{{ t.share }}</button>
            <button liteButton><svg [liteIcon]="plusStrokeIcon"></svg>{{ t.create }}</button>
          </ng-template>
          <div liteTabsList class="border-b-0">
            @for (tab of t.tabs; track tab) {
              <button liteTabsTrigger [value]="tab" [aria-controls]="undefined">{{ tab }}</button>
            }
          </div>
        </header>
      </div>
    }
  `,
})
export class PageHeaderDemo {
  readonly simple = input(false, { transform: booleanAttribute });
  protected readonly t = t;
  protected readonly downloadStrokeIcon = downloadStrokeIcon;
  protected readonly calendarStrokeIcon = calendarStrokeIcon;
  protected readonly usersStrokeIcon = usersStrokeIcon;
  protected readonly shareStrokeIcon = shareStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
}
