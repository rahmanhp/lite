<script lang="ts">
  import { CheckCircleStrokeIcon } from "@liteds/icons-svelte";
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

  let step = $state(0);
  let file = $state.raw({ name: "", rows: [] as string[][] });
  let fields = $state.raw<FieldId[]>([]);
  let error = $state("");
  let imported = $state(false);
  const [columns = [], ...rows] = $derived(file.rows);
  const email = $derived(fields.indexOf("email"));
  // Row numbers as in a spreadsheet, where the column names are row 1.
  const bad = $derived(
    rows.map((row, i) => ({ row: i + 2, value: row[email] ?? "" })).filter(({ value }) => !/^\S+@\S+\.\S+$/.test(value)),
  );
  const good = $derived(rows.length - bad.length);
  const read = (name: string, text: string) => {
    const parsed = parse(text);
    error = parsed.length > 1 ? "" : content.empty;
    if (parsed.length < 2) return;
    file = { name, rows: parsed };
    fields = parsed[0].map(guess).map((field, i, all) => (all.indexOf(field) === i ? field : "skip"));
    step = 1;
  };
  const restart = () => {
    step = 0;
    imported = false;
  };
</script>

<Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
  <h2 class="text-h5 font-semibold">{content.title}</h2>
  <Stepper aria-label={content.progress}>
    {#each content.steps as label, i (label)}
      {@const status = i < step || imported ? "done" : i === step ? "current" : "upcoming"}
      <Step index={i + 1} {status} statusLabel={status === "done" ? content.done : undefined}>
        {label}
      </Step>
    {/each}
  </Stepper>
  {#if step === 0}
    <FileUpload
      accept=".csv,text/csv"
      title={content.drop}
      hint={content.hint}
      onFiles={async ([next]) => {
        if (next) read(next.name, await next.text());
      }}
    />
    <p role="alert" class="text-small text-danger empty:hidden">{error || null}</p>
    <Button variant="ghost" size="sm" class="self-center" onclick={() => read(content.exampleName, content.exampleText)}>
      {content.example}
    </Button>
  {/if}
  {#if step === 1}
    <FileUploadItem name={file.name} detail={content.found(rows.length)} onRemove={restart} removeLabel={content.remove} />
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            {content.columns.file}
          </TableHead>
          <TableHead>
            {content.columns.sample}
          </TableHead>
          <TableHead class="w-44">
            {content.columns.field}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {#each columns as column, i}
          <TableRow>
            <TableCell class="font-medium">
              {column}
            </TableCell>
            <TableCell class="text-fg-muted">
              {rows[0][i]}
            </TableCell>
            <TableCell>
              <!-- A field takes one column: picking it here frees it elsewhere. -->
              <Select
                value={fields[i]}
                onValueChange={(value: FieldId) =>
                  (fields = fields.map((field, at) => (at === i ? value : field === value ? "skip" : field)))}
              >
                <SelectTrigger size="sm" aria-label={content.goesTo(column)} class="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {#each Object.entries(content.fields) as [value, label] (value)}
                    <SelectItem {value}>
                      {label}
                    </SelectItem>
                  {/each}
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        {/each}
      </TableBody>
    </Table>
    <p role="status" class="text-small text-fg-muted empty:hidden">{email < 0 ? content.needEmail : null}</p>
    <div class="flex justify-between gap-3">
      <Button variant="secondary" onclick={restart}>
        {content.back}
      </Button>
      <Button disabled={email < 0} onclick={() => (step = 2)}>
        {content.next}
      </Button>
    </div>
  {/if}
  {#if step === 2}
    <p role="status" class="flex items-center gap-2 text-small font-medium">
      <CheckCircleStrokeIcon aria-hidden="true" class="size-5 text-success" />
      {imported ? content.success(good) : content.ready(good)}
    </p>
    {#if bad.length > 0 && !imported}
      <Alert tone="warning">
        <AlertTitle>
          {content.problems(bad.length)}
        </AlertTitle>
        <AlertDescription>
          <ul>
            {#each bad.slice(0, 5) as item (item.row)}
              <li>{content.problem(item.row, item.value)}</li>
            {/each}
          </ul>
          <p class="mt-1">{content.skipped}</p>
        </AlertDescription>
      </Alert>
    {/if}
    {#if imported}
      <Button variant="secondary" class="self-start" onclick={restart}>
        {content.again}
      </Button>
    {:else}
      <div class="flex justify-between gap-3">
        <Button variant="secondary" onclick={() => (step = 1)}>
          {content.back}
        </Button>
        <Button disabled={good === 0} onclick={() => (imported = true)}>
          {content.submit(good)}
        </Button>
      </div>
    {/if}
  {/if}
</Card>
