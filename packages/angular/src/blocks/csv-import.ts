import { Component, computed, signal } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { Item } from "@/lib/render";

/** Example content: replace it with your own. */
const content = {
  title: "Import people",
  progress: "Import progress",
  steps: ["Upload", "Match", "Check"],
  done: "completed",
  drop: "Drop a CSV file here or browse",
  hint: "The first row holds the column names",
  example: "Try an example file",
  exampleName: "people.csv",
  exampleText:
    "Full name,E-mail,Job\nAna Putri,ana@example.com,Designer\nBima Surya,bima@example.com,Developer\nDina Kusuma,dina.example.com,Developer\n",
  empty: "This file has no rows. Choose another one.",
  remove: "Choose another file",
  found: (rows: number) => `${rows} rows`,
  columns: { file: "Column in your file", sample: "First value", field: "Goes to" },
  goesTo: (column: string) => `Where ${column} goes`,
  fields: { name: "Name", email: "Email", role: "Role", skip: "Do not import" },
  needEmail: "Match one column to Email, so everyone can be invited.",
  ready: (count: number) => `${count} ${count === 1 ? "person is" : "people are"} ready`,
  problems: (count: number) => `${count} ${count === 1 ? "row needs" : "rows need"} a fix`,
  problem: (row: number, value: string) => `Row ${row}: “${value}” is not an email address.`,
  skipped: "You can import the rest now and fix these later.",
  back: "Back",
  next: "Continue",
  submit: (count: number) => `Import ${count}`,
  success: (count: number) => `Imported ${count}`,
  again: "Import another file",
} as const;

type FieldId = keyof typeof content.fields;

/** Rows of cells. Reads quoted cells ("Putri, Ana") and doubled quotes; for large files use a CSV library. */
function parse(text: string) {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') cell += text[(i += 1)];
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === "," || char === "\n") {
      rows[rows.length - 1].push(cell.trim());
      cell = "";
      if (char === "\n") rows.push([]);
    } else cell += char;
  }
  rows[rows.length - 1].push(cell.trim());
  return rows.filter((row) => row.some(Boolean));
}

/** The likely field for a column name; everything can be changed by hand. */
function guess(column: string): FieldId {
  if (/mail/i.test(column)) return "email";
  if (/name/i.test(column)) return "name";
  return /role|job|title/i.test(column) ? "role" : "skip";
}

/** Bring a CSV file in: upload it, match its columns to your fields, and see what is wrong before anything is saved. */
@Component({
  selector: "app-csv-import",
  imports: [
    Alert,
    AlertDescription,
    AlertTitle,
    Button,
    Card,
    FileUpload,
    FileUploadItem,
    Icon,
    Item,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Step,
    Stepper,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-5 p-4 sm:p-6">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <ol liteStepper [aria-label]="content.progress">
        @for (label of content.steps; track label; let i = $index) {
          <li
            *liteItem="label"
            liteStep
            [index]="i + 1"
            [status]="i < step() || imported() ? 'done' : i === step() ? 'current' : 'upcoming'"
            [statusLabel]="
              (i < step() || imported() ? 'done' : i === step() ? 'current' : 'upcoming') === 'done' ? content.done : undefined
            "
          >
            {{ label }}
          </li>
        }
      </ol>
      @if (step() === 0) {
        <div liteFileUpload accept=".csv,text/csv" [title]="content.drop" [hint]="content.hint" (files)="onFileUploadFiles($event)"></div>
        <p role="alert" class="text-small text-danger empty:hidden">{{ error() || null }}</p>
        <button liteButton variant="ghost" size="sm" class="self-center" (click)="read(content.exampleName, content.exampleText)">
          {{ content.example }}
        </button>
      }
      @if (step() === 1) {
        <div
          liteFileUploadItem
          [name]="file().name"
          [detail]="content.found(rows().length)"
          [onRemove]="restart"
          [removeLabel]="content.remove"
        ></div>
        <div liteTable>
          <thead liteTableHeader>
            <tr liteTableRow>
              <th liteTableHead>{{ content.columns.file }}</th>
              <th liteTableHead>{{ content.columns.sample }}</th>
              <th liteTableHead class="w-44">{{ content.columns.field }}</th>
            </tr>
          </thead>
          <tbody liteTableBody>
            @for (column of columns(); track $index; let i = $index) {
              <tr liteTableRow>
                <td liteTableCell class="font-medium">{{ column }}</td>
                <td liteTableCell class="text-fg-muted">{{ rows()[0]?.[i] }}</td>
                <td liteTableCell>
                  <!-- A field takes one column: picking it here frees it elsewhere. -->
                  <ng-container
                    liteSelect
                    [value]="fields()[i]"
                    (valueChange)="fields.set(fields().map((field, at) => (at === i ? $any($event) : field === $event ? 'skip' : field)))"
                  >
                    <button liteSelectTrigger size="sm" [aria-label]="content.goesTo(column)" class="w-40">
                      <span liteSelectValue></span>
                    </button>
                    <div *litePortal liteSelectContent>
                      @for (item of Object.entries(content.fields); track item[0]) {
                        @let value = item[0]; @let label = item[1];
                        <div liteSelectItem [value]="value">{{ label }}</div>
                      }
                    </div>
                  </ng-container>
                </td>
              </tr>
            }
          </tbody>
        </div>
        <p role="status" class="text-small text-fg-muted empty:hidden">{{ email() < 0 ? content.needEmail : null }}</p>
        <div class="flex justify-between gap-3">
          <button liteButton variant="secondary" (click)="restart()">{{ content.back }}</button>
          <button liteButton [attr.disabled]="email() < 0 ? '' : null" (click)="step.set(2)">{{ content.next }}</button>
        </div>
      }
      @if (step() === 2) {
        <p role="status" class="flex items-center gap-2 text-small font-medium">
          <svg [liteIcon]="checkCircleStrokeIcon" class="size-5 text-success"></svg>&ngsp;{{
            imported() ? content.success(good()) : content.ready(good())
          }}
        </p>
        @if (bad().length > 0 && !imported()) {
          <div liteAlert tone="warning">
            <p liteAlertTitle>{{ content.problems(bad().length) }}</p>
            <div liteAlertDescription>
              <ul>
                @for (item of bad().slice(0, 5); track item.row) {
                  <li>{{ content.problem(item.row, item.value) }}</li>
                }
              </ul>
              <p class="mt-1">{{ content.skipped }}</p>
            </div>
          </div>
        }
        @if (imported()) {
          <button liteButton variant="secondary" class="self-start" (click)="restart()">{{ content.again }}</button>
        } @else {
          <div class="flex justify-between gap-3">
            <button liteButton variant="secondary" (click)="step.set(1)">{{ content.back }}</button>
            <button liteButton [attr.disabled]="good() === 0 ? '' : null" (click)="imported.set(true)">{{ content.submit(good()) }}</button>
          </div>
        }
      }
    </div>
  `,
})
export class CsvImport {
  protected readonly step = signal(0);
  protected readonly file = signal({ name: "", rows: [] as string[][] });
  protected readonly fields = signal<FieldId[]>([]);
  protected readonly error = signal("");
  protected readonly imported = signal(false);
  protected readonly columns = computed(() => this.file().rows[0] ?? []);
  protected readonly rows = computed(() => this.file().rows.slice(1));
  protected readonly email = computed(() => this.fields().indexOf("email"));
  // Row numbers as in a spreadsheet, where the column names are row 1.
  protected readonly bad = computed(() =>
    this.rows()
      .map((row, i) => ({ row: i + 2, value: row[this.email()] ?? "" }))
      .filter(({ value }) => !/^\S+@\S+\.\S+$/.test(value)),
  );
  protected readonly good = computed(() => this.rows().length - this.bad().length);
  protected read(name: string, text: string) {
    const parsed = parse(text);
    this.error.set(parsed.length > 1 ? "" : content.empty);
    if (parsed.length < 2) return;
    this.file.set({ name, rows: parsed });
    this.fields.set(parsed[0].map(guess).map((field, i, all) => (all.indexOf(field) === i ? field : "skip")));
    this.step.set(1);
  }
  protected readonly restart = () => {
    this.step.set(0);
    this.imported.set(false);
  };
  protected async onFileUploadFiles([next]: File[]) {
    if (next) this.read(next.name, await next.text());
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
}
