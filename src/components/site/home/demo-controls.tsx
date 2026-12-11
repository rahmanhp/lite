"use client";

import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";

/** A real Select for the platform demos, labelled by its visible text or `label`. */
export function DemoSelect({
  label,
  options,
  size,
  className,
}: {
  label: string;
  options: readonly string[];
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <Select defaultValue={options[0]}>
      <SelectTrigger size={size} aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Windows toggle switch: the On / Off text beside it follows the switch, as in Fluent. */
export function WindowsToggle({ label, on, off }: { label: string; on: string; off: string }) {
  const [checked, setChecked] = useState(false);
  return (
    <label className="flex flex-col gap-1 text-small text-fg">
      {label}
      <span className="flex items-center gap-2">
        <Switch checked={checked} onCheckedChange={setChecked} />
        <span aria-hidden="true" className={cn(!checked && "text-fg-muted")}>
          {checked ? on : off}
        </span>
      </span>
    </label>
  );
}
