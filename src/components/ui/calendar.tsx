"use client";

import { ChevronDownStrokeIcon, ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps } from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";

/**
 * Figma `Web / Date Picker` calendar: 36px days, `primary` for the chosen day and range ends, `primary-subtle`
 * between them, muted days outside the month. `captionLayout="dropdown"` is the `Caption=Dropdown` variant: month and
 * year dropdowns (native selects under a ghost label, so keyboard and screen readers get the platform picker).
 */
export function Calendar({ className, classNames, showOutsideDays = true, ...props }: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      labels={{
        // The visible day number comes first so the name matches what is shown (WCAG 2.5.3).
        labelDayButton: (date, modifiers, options, dateLib) => {
          let label = dateLib?.format(date, "d MMMM yyyy, EEEE") ?? date.toDateString();
          if (modifiers.today) label += ", today";
          if (modifiers.selected) label += ", selected";
          return label;
        },
        ...props.labels,
      }}
      className={cn("w-fit text-small text-fg", className)}
      classNames={{
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex flex-col gap-0.5",
        month_caption: "flex h-9 items-center justify-center",
        caption_label: "inline-flex items-center gap-1 text-small font-semibold",
        dropdowns: "relative z-10 flex items-center gap-1",
        dropdown_root:
          "relative inline-flex h-7 items-center rounded-sm pr-1.5 pl-2 transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        dropdown: "absolute inset-0 cursor-pointer appearance-none bg-bg text-fg opacity-0",
        nav: "absolute inset-x-0 top-0 flex h-9 items-center justify-between",
        button_previous: cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "text-fg-muted"),
        button_next: cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "text-fg-muted"),
        month_grid: "border-collapse",
        weekdays: "flex",
        weekday: "flex size-9 items-center justify-center text-caption font-regular text-fg-muted",
        week: "flex",
        day: "group/day size-9 p-0 text-center",
        day_button:
          "flex size-9 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-muted group-data-[selected=true]/day:hover:bg-transparent",
        today: "font-semibold text-link",
        outside: "text-fg-muted",
        disabled: "pointer-events-none opacity-50",
        selected: "[&>button]:bg-primary [&>button]:text-primary-fg [&>button]:font-regular",
        range_start: "rounded-l-md bg-primary-subtle",
        range_end: "rounded-r-md bg-primary-subtle",
        range_middle: "bg-primary-subtle [&>button]:bg-transparent! [&>button]:text-fg! [&>button]:rounded-none",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeftStrokeIcon aria-hidden="true" className="size-4" />
          ) : orientation === "down" ? (
            <ChevronDownStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
          ) : (
            <ChevronRightStrokeIcon aria-hidden="true" className="size-4" />
          ),
      }}
      {...props}
    />
  );
}
