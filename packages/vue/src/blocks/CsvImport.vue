<script setup lang="ts">
import { CheckCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
      rows[rows.length - 1]!.push(cell.trim());
      cell = "";
      if (char === "\n") rows.push([]);
    } else cell += char;
  }
  rows[rows.length - 1]!.push(cell.trim());
  return rows.filter((row) => row.some(Boolean));
}

/** The likely field for a column name; everything can be changed by hand. */
function guess(column: string): FieldId {
  if (/mail/i.test(column)) return "email";
  if (/name/i.test(column)) return "name";
  return /role|job|title/i.test(column) ? "role" : "skip";
}

/** Bring a CSV file in: upload it, match its columns to your fields, and see what is wrong before anything is saved. */

const step = ref(0);
const file = shallowRef({ name: "", rows: [] as string[][] });
const fields = shallowRef<FieldId[]>([]);
const error = ref("");
const imported = ref(false);
const columns = computed(() => file.value.rows[0] ?? []);
const rows = computed(() => file.value.rows.slice(1));
const email = computed(() => fields.value.indexOf("email"));
// Row numbers as in a spreadsheet, where the column names are row 1.
const bad = computed(() =>
  rows.value.map((row, i) => ({ row: i + 2, value: row[email.value] ?? "" })).filter(({ value }) => !/^\S+@\S+\.\S+$/.test(value)),
);
const good = computed(() => rows.value.length - bad.value.length);

const read = (name: string, text: string) => {
  const parsed = parse(text);
  error.value = parsed.length > 1 ? "" : content.empty;
  if (parsed.length < 2) return;
  file.value = { name, rows: parsed };
  fields.value = parsed[0]!.map(guess).map((field, i, all) => (all.indexOf(field) === i ? field : "skip"));
  step.value = 1;
};
const restart = () => {
  step.value = 0;
  imported.value = false;
};

async function onFileUploadFiles([next]: File[]) {
  if (next) read(next.name, await next.text());
}
</script>

<template>
  <Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
    <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
    <Stepper :aria-label="content.progress">
      <Step
        v-for="(label, i) in content.steps"
        :key="label"
        :index="i + 1"
        :status="i < step || imported ? 'done' : i === step ? 'current' : 'upcoming'"
        :status-label="(i < step || imported ? 'done' : i === step ? 'current' : 'upcoming') === 'done' ? content.done : undefined"
      >
        {{ label }}
      </Step>
    </Stepper>
    <template v-if="step === 0">
      <FileUpload accept=".csv,text/csv" :title="content.drop" :hint="content.hint" @files="onFileUploadFiles" />
      <p role="alert" class="text-small text-danger empty:hidden">{{ error || null }}</p>
      <Button variant="ghost" size="sm" class="self-center" @click="read(content.exampleName, content.exampleText)">
        {{ content.example }}
      </Button>
    </template>
    <template v-if="step === 1">
      <FileUploadItem :name="file.name" :detail="content.found(rows.length)" @remove="restart" :remove-label="content.remove" />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{{ content.columns.file }}</TableHead>
            <TableHead>{{ content.columns.sample }}</TableHead>
            <TableHead class="w-44">{{ content.columns.field }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(column, i) in columns" :key="i">
            <TableCell class="font-medium">{{ column }}</TableCell>
            <TableCell class="text-fg-muted">{{ rows[0]![i] }}</TableCell>
            <TableCell>
              <!-- A field takes one column: picking it here frees it elsewhere. -->
              <Select
                :model-value="fields[i]"
                @update:model-value="fields = fields.map((field, at) => (at === i ? $event : field === $event ? 'skip' : field))"
              >
                <SelectTrigger size="sm" :aria-label="content.goesTo(column)" class="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="[value, label] in Object.entries(content.fields)" :key="value" :value="value">{{ label }}</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <p role="status" class="text-small text-fg-muted empty:hidden">{{ email < 0 ? content.needEmail : null }}</p>
      <div class="flex justify-between gap-3">
        <Button variant="secondary" @click="restart">{{ content.back }}</Button>
        <Button :disabled="email < 0" @click="step = 2">{{ content.next }}</Button>
      </div>
    </template>
    <template v-if="step === 2">
      <p role="status" class="flex items-center gap-2 text-small font-medium">
        <CheckCircleStrokeIcon aria-hidden="true" class="size-5 text-success" />
        {{ imported ? content.success(good) : content.ready(good) }}
      </p>
      <Alert v-if="bad.length > 0 && !imported" tone="warning">
        <AlertTitle>{{ content.problems(bad.length) }}</AlertTitle>
        <AlertDescription>
          <ul>
            <li v-for="item in bad.slice(0, 5)" :key="item.row">{{ content.problem(item.row, item.value) }}</li>
          </ul>
          <p class="mt-1">{{ content.skipped }}</p>
        </AlertDescription>
      </Alert>
      <Button v-if="imported" variant="secondary" class="self-start" @click="restart">{{ content.again }}</Button>
      <div v-else class="flex justify-between gap-3">
        <Button variant="secondary" @click="step = 1">{{ content.back }}</Button>
        <Button :disabled="good === 0" @click="imported = true">{{ content.submit(good) }}</Button>
      </div>
    </template>
  </Card>
</template>
