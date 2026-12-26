/** @jsxImportSource preact */
import { chevronRightStrokeIcon } from "@liteds/icons";
import { Fragment, useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const ChevronRightStrokeIcon = createIcon(chevronRightStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  columns: { details: "Details", order: "Order", customer: "Customer", status: "Status", total: "Total" },
  toggle: (order: string) => `Items of ${order}`,
  items: "Items",
  statuses: { sent: "Sent", packing: "Packing" },
  orders: [
    { id: "LT-2041", customer: "Studio Biru", status: "packing", items: [{ name: "Notebook, A5", count: 4, price: 12 }, { name: "Pen, black", count: 10, price: 2 }] },
    { id: "LT-2040", customer: "Kopi Nusantara", status: "sent", items: [{ name: "Poster, 50 by 70", count: 1, price: 35 }] },
    { id: "LT-2039", customer: "Rute Timur", status: "sent", items: [{ name: "Sticker set", count: 3, price: 6 }, { name: "Tote bag", count: 2, price: 18 }] },
  ],
} as const;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
/** A table whose rows open to show what is inside, so the overview stays short. */
export function ExpandableTable() {
  const [open, setOpen] = useState<readonly string[]>([content.orders[0].id]);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">
            <span className="sr-only">{content.columns.details}</span>
          </TableHead>
          <TableHead>{content.columns.order}</TableHead>
          <TableHead>{content.columns.customer}</TableHead>
          <TableHead>{content.columns.status}</TableHead>
          <TableHead className="text-right">{content.columns.total}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {content.orders.map((order) => {
          const shown = open.includes(order.id);
          const total = order.items.reduce((sum, item) => sum + item.count * item.price, 0);
          return (
            <Fragment key={order.id}>
              <TableRow>
                <TableCell>
                  <IconButton
                    size="sm"
                    aria-label={content.toggle(order.id)}
                    aria-expanded={shown}
                    aria-controls={shown ? `items-${order.id}` : undefined}
                    onClick={() => setOpen(shown ? open.filter((id) => id !== order.id) : [...open, order.id])}
                  >
                    <ChevronRightStrokeIcon className={cn("transition-transform", shown && "rotate-90")} />
                  </IconButton>
                </TableCell>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell className="text-fg-muted">{order.customer}</TableCell>
                <TableCell>
                  <Badge variant={order.status === "sent" ? "success" : "secondary"}>{content.statuses[order.status]}</Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{money.format(total)}</TableCell>
              </TableRow>
              {shown && (
                <TableRow id={`items-${order.id}`} className="bg-surface hover:bg-surface">
                  <TableCell />
                  <TableCell colSpan={4}>
                    <ul aria-label={content.items} className="flex flex-col gap-2 py-1">
                      {order.items.map((item) => (
                        <li key={item.name} className="flex justify-between gap-4">
                          <span>
                            {item.name} <span className="text-fg-muted">× {item.count}</span>
                          </span>
                          <span className="tabular-nums">{money.format(item.count * item.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
