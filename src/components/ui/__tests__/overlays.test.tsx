// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../alert-dialog";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "../command";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../sheet";

afterEach(cleanup);

beforeAll(() => {
  // jsdom lacks these; Radix and cmdk call them.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
});

describe("Dialog, Alert Dialog and Sheet", () => {
  it("opens a named dialog and closes it with the close button", async () => {
    render(
      <Dialog>
        <DialogTrigger>Edit</DialogTrigger>
        <DialogContent closeLabel="Close">
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Changes show on your profile.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toHaveAccessibleDescription(
      "Changes show on your profile.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("uses the Danger style for a destructive alert dialog", async () => {
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>You can’t undo this.</AlertDialogDescription>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <AlertDialogAction tone="destructive">Delete project</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("alertdialog", { name: "Delete this project?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete project" }).className).toContain("bg-danger-solid");
  });

  it("slides a sheet in from the chosen side", async () => {
    render(
      <Sheet>
        <SheetTrigger>Filters</SheetTrigger>
        <SheetContent side="bottom" aria-describedby={undefined}>
          <SheetTitle>Filters</SheetTitle>
        </SheetContent>
      </Sheet>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    expect(screen.getByRole("dialog", { name: "Filters" }).className).toContain("rounded-t-xl");
  });
});

describe("Popover, Dropdown Menu and Command", () => {
  it("opens a popover", async () => {
    render(
      <Popover>
        <PopoverTrigger>Dimensions</PopoverTrigger>
        <PopoverContent>Width</PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dimensions" }));
    expect(screen.getByText("Width")).toBeInTheDocument();
  });

  it("lists menu items and marks danger ones", async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    expect(screen.getByRole("menuitem", { name: "Delete" }).className).toContain("text-danger");
  });

  it("filters command items as you type", async () => {
    render(
      <Command label="Commands">
        <CommandInput aria-label="Search commands" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem>New project</CommandItem>
          <CommandItem>Profile</CommandItem>
        </CommandList>
      </Command>,
    );
    await userEvent.type(screen.getByRole("combobox"), "prof");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });
});
