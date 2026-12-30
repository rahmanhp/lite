import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { buttonPreview, DEVICES } from "@/content/previews";
import { cn } from "@/lib/cn";
import { type PlatformId, PLATFORM_LABELS } from "@/lib/platforms";
import { PreviewFrame } from "../preview-frame";

const form = buttonPreview.form;

/** The preview of the Button page. `children` is the code of the Code tab. */
export function ButtonPreview({ platform = "web", children }: { platform?: PlatformId; children: ReactNode }) {
  const drawn = platform !== "web" && platform !== "react-native";
  return (
    <PreviewFrame
      label={buttonPreview.label(PLATFORM_LABELS[platform])}
      devices={DEVICES[platform]}
      parts={buttonPreview.parts[platform]}
      hint={buttonPreview.hint}
      note={platform === "web" ? undefined : buttonPreview.picture[platform]}
      picture={platform !== "web"}
      // The code box of the page, without its own frame.
      code={<div className="*:mt-0 *:rounded-none *:border-0">{children}</div>}
    >
      {drawn ? <NativeForm {...NATIVE[platform]} /> : <WebForm still={platform !== "web"} />}
    </PreviewFrame>
  );
}

/** A form people know that uses the four variants. It follows the room it gets, as on a real device. */
function WebForm({ still }: { still: boolean }) {
  return (
    <Card className="w-full max-w-140 gap-5 p-5 @min-[32rem]:p-6" inert={still}>
      <div>
        <p className="text-h4 text-fg">{form.title}</p>
        <p className="text-small text-fg-muted">{form.lead}</p>
      </div>
      <div className="flex items-center gap-3">
        <Avatar size={40}>
          <AvatarFallback className="bg-primary-subtle text-link">{form.initials}</AvatarFallback>
        </Avatar>
        <Button variant="ghost" data-part="ghost">
          {form.photo}
        </Button>
      </div>
      <div className="grid gap-4 @min-[32rem]:grid-cols-2">
        {[form.name, form.email].map(([label, value]) => (
          <Field key={label}>
            <FieldLabel>{label}</FieldLabel>
            <FieldControl>
              <Input defaultValue={value} autoComplete="off" />
            </FieldControl>
          </Field>
        ))}
      </div>
      <div className="flex gap-3 *:flex-1 @min-[32rem]:justify-end @min-[32rem]:*:flex-none">
        <Button variant="secondary" data-part="secondary">
          {form.cancel}
        </Button>
        <Button data-part="primary">{form.save}</Button>
      </div>
      <Separator />
      <div className="flex flex-col gap-3 @min-[32rem]:flex-row @min-[32rem]:items-center @min-[32rem]:justify-between">
        <div>
          <p className="text-small font-medium text-fg">{form.remove}</p>
          <p className="text-small text-fg-muted">{form.removeText}</p>
        </div>
        <Button variant="danger" data-part="danger">
          {form.remove}
        </Button>
      </div>
    </Card>
  );
}

type Drawn = { part: string; label: string; className: string };
type NativeStyle = {
  card: string;
  title: string;
  /** Phones stack the actions, the main one on top; computers keep them in a row at the end. */
  actions: string;
  button: string;
  field: string;
  photo: Drawn;
  /** In the order of a row: the main action last. */
  buttons: Drawn[];
};

const STACK = "flex-col-reverse @min-[36rem]:flex-row @min-[36rem]:*:flex-1";

/** The system controls in Lite colors, as `native/` styles them. A drawing: they can't run in a browser. */
const NATIVE: Record<"ios" | "macos" | "android" | "windows", NativeStyle> = {
  ios: {
    card: "gap-4 p-3",
    title: "text-h4 font-semibold",
    actions: STACK,
    button: "h-11 rounded-lg px-4 text-body font-semibold",
    field: "h-11 rounded-md bg-muted px-3 text-body",
    photo: { part: "plain", label: form.photo, className: "px-2 text-link" },
    buttons: [
      { part: "destructive", label: form.remove, className: "bg-danger-solid text-primary-fg" },
      { part: "bordered", label: form.cancel, className: "bg-muted text-fg" },
      { part: "tinted", label: form.share, className: "bg-primary-subtle text-link" },
      { part: "filled", label: form.save, className: "bg-primary text-primary-fg" },
    ],
  },
  macos: {
    card: "gap-4 p-3",
    title: "text-h6",
    actions: "flex-wrap justify-end *:first:mr-auto",
    button: "h-7 rounded-md px-3 text-small",
    field: "h-7 rounded-md border border-line bg-bg px-2 text-small",
    photo: { part: "borderless", label: form.photo, className: "px-2 text-link" },
    buttons: [
      { part: "destructive", label: `${form.remove}…`, className: "border border-line text-danger shadow-sm" },
      { part: "bordered", label: form.cancel, className: "border border-line text-fg shadow-sm" },
      { part: "default", label: form.save, className: "bg-primary text-primary-fg shadow-sm" },
    ],
  },
  android: {
    card: "gap-4 p-3",
    title: "text-h4 font-regular",
    actions: STACK,
    button: "h-10 rounded-full px-4 text-small font-medium",
    field: "h-12 rounded-sm border border-line-strong px-4 text-body",
    photo: { part: "text", label: form.photo, className: "px-3 text-link" },
    buttons: [
      { part: "destructive", label: form.remove, className: "text-danger" },
      { part: "outlined", label: form.cancel, className: "border border-line-strong text-link" },
      { part: "tonal", label: form.share, className: "bg-primary-subtle text-link" },
      { part: "filled", label: form.save, className: "bg-primary text-primary-fg" },
    ],
  },
  windows: {
    card: "gap-4 p-3",
    title: "text-h4 font-semibold",
    actions: "justify-end",
    button: "h-8 rounded-sm px-3 text-small",
    field: "h-8 rounded-sm border border-line border-b-line-strong bg-bg px-3 text-small",
    photo: { part: "subtle", label: form.photo, className: "text-fg" },
    // Windows puts the main action first.
    buttons: [
      { part: "accent", label: form.save, className: "bg-primary text-primary-fg" },
      { part: "standard", label: form.cancel, className: "border border-line text-fg shadow-sm" },
    ],
  },
};

function NativeForm({ card, title, actions, button, field, photo, buttons }: NativeStyle) {
  const draw = ({ part, label, className }: Drawn) => (
    <span key={part} data-part={part} className={cn("flex shrink-0 items-center justify-center whitespace-nowrap", button, className)}>
      {label}
    </span>
  );
  return (
    <div className={cn("flex w-full flex-col text-fg", card)}>
      <p className={title}>{form.title}</p>
      <div className="flex items-center gap-2">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary-subtle text-small font-medium text-link">{form.initials}</span>
        {draw(photo)}
      </div>
      <div className="grid gap-3 @min-[28rem]:grid-cols-2">
        {[form.name, form.email].map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <span className="text-caption text-fg-muted">{label}</span>
            <span className={cn("flex items-center", field)}>{value}</span>
          </div>
        ))}
      </div>
      <div className={cn("flex gap-2.5 pt-1", actions)}>{buttons.map(draw)}</div>
    </div>
  );
}
