/** @jsxImportSource preact */
import { checkCircleStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Step, Stepper } from "@/components/ui/stepper/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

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
  exampleText: "Full name,E-mail,Job\nAna Putri,ana@example.com,Designer\nBima Surya,bima@example.com,Developer\nDina Kusuma,dina.example.com,Developer\n",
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
export function CsvImport() {
  const [step, setStep] = useState(0);
  const [file, setFile] = useState({ name: "", rows: [] as string[][] });
  const [fields, setFields] = useState<FieldId[]>([]);
  const [error, setError] = useState("");
  const [imported, setImported] = useState(false);
  const [columns = [], ...rows] = file.rows;
  const email = fields.indexOf("email");
  // Row numbers as in a spreadsheet, where the column names are row 1.
  const bad = rows.map((row, i) => ({ row: i + 2, value: row[email] ?? "" })).filter(({ value }) => !/^\S+@\S+\.\S+$/.test(value));
  const good = rows.length - bad.length;

  const read = (name: string, text: string) => {
    const parsed = parse(text);
    setError(parsed.length > 1 ? "" : content.empty);
    if (parsed.length < 2) return;
    setFile({ name, rows: parsed });
    setFields(parsed[0].map(guess).map((field, i, all) => (all.indexOf(field) === i ? field : "skip")));
    setStep(1);
  };
  const restart = () => {
    setStep(0);
    setImported(false);
  };
  return (
    <Card className="w-full max-w-160 gap-5 p-4 sm:p-6">
      <h2 className="text-h5 font-semibold">{content.title}</h2>
      <Stepper aria-label={content.progress}>
        {content.steps.map((label, i) => {
          const status = i < step || imported ? "done" : i === step ? "current" : "upcoming";
          return (
            <Step key={label} index={i + 1} status={status} statusLabel={status === "done" ? content.done : undefined}>
              {label}
            </Step>
          );
        })}
      </Stepper>
      {step === 0 && (
        <>
          <FileUpload
            accept=".csv,text/csv"
            title={content.drop}
            hint={content.hint}
            onFiles={async ([next]) => {
              if (next) read(next.name, await next.text());
            }}
          />
          <p role="alert" className="text-small text-danger empty:hidden">
            {error || null}
          </p>
          <Button variant="ghost" size="sm" className="self-center" onClick={() => read(content.exampleName, content.exampleText)}>
            {content.example}
          </Button>
        </>
      )}
      {step === 1 && (
        <>
          <FileUploadItem name={file.name} detail={content.found(rows.length)} onRemove={restart} removeLabel={content.remove} />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{content.columns.file}</TableHead>
                <TableHead>{content.columns.sample}</TableHead>
                <TableHead className="w-44">{content.columns.field}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {columns.map((column, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{column}</TableCell>
                  <TableCell className="text-fg-muted">{rows[0][i]}</TableCell>
                  <TableCell>
                    <Select
                      value={fields[i]}
                      // A field takes one column: picking it here frees it elsewhere.
                      onValueChange={(value) => setFields(fields.map((field, at) => (at === i ? (value as FieldId) : field === value ? "skip" : field)))}
                    >
                      <SelectTrigger size="sm" aria-label={content.goesTo(column)} className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(content.fields).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p role="status" className="text-small text-fg-muted empty:hidden">
            {email < 0 ? content.needEmail : null}
          </p>
          <div className="flex justify-between gap-3">
            <Button variant="secondary" onClick={restart}>
              {content.back}
            </Button>
            <Button disabled={email < 0} onClick={() => setStep(2)}>
              {content.next}
            </Button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <p role="status" className="flex items-center gap-2 text-small font-medium">
            <CheckCircleStrokeIcon aria-hidden="true" className="size-5 text-success" />
            {imported ? content.success(good) : content.ready(good)}
          </p>
          {bad.length > 0 && !imported && (
            <Alert tone="warning">
              <AlertTitle>{content.problems(bad.length)}</AlertTitle>
              <AlertDescription>
                <ul>
                  {bad.slice(0, 5).map((item) => (
                    <li key={item.row}>{content.problem(item.row, item.value)}</li>
                  ))}
                </ul>
                <p className="mt-1">{content.skipped}</p>
              </AlertDescription>
            </Alert>
          )}
          {imported ? (
            <Button variant="secondary" className="self-start" onClick={restart}>
              {content.again}
            </Button>
          ) : (
            <div className="flex justify-between gap-3">
              <Button variant="secondary" onClick={() => setStep(1)}>
                {content.back}
              </Button>
              <Button disabled={good === 0} onClick={() => setImported(true)}>
                {content.submit(good)}
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
