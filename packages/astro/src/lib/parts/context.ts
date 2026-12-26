import { createContext } from "@/lib/context";

/** What the roots of the components hand to their parts, on the server. */
const inside = <T>(name: string) => {
  const context = createContext<T | null>(null);
  return {
    provide: context.provide as <R>(value: T, render: () => R) => R,
    use: () => {
      const value = context.use();
      if (!value) throw new Error(`This part belongs inside <${name}>.`);
      return value;
    },
  };
};

export const DialogContext = inside<{ id: string }>("Dialog");
export const PopoverContext = inside<{ id: string }>("Popover");
export const MenuContext = inside<{ id: string; area: boolean }>("DropdownMenu");
export const MenuChoice = createContext<{ value?: string; checked?: boolean }>({});
export const TooltipContext = inside<{ id: string }>("Tooltip");
export const TooltipDelay = createContext<{ delay?: number; skip?: number }>({});
export const FoldContext = inside<{ id: string; open: boolean; disabled: boolean }>("Collapsible");
export const AccordionContext = inside<{ values: string[]; locked: boolean; orientation: string; disabled: boolean }>("Accordion");
export const AccordionItemContext = inside<{ id: string; open: boolean; disabled: boolean }>("AccordionItem");
export const TabsContext = inside<{ id: string; value: string; orientation: "horizontal" | "vertical" }>("Tabs");
export const SelectContext = inside<{ id: string; value: string; disabled: boolean; required: boolean; /** The words of each option. */ words: Map<string, string>; mark: string }>("Select");
export const OptionContext = inside<{ value: string; chosen: boolean }>("SelectItem");
export const CheckContext = createContext<{ state: string; disabled: boolean }>({ state: "unchecked", disabled: false });
export const RadioContext = inside<{ value?: string; name?: string; required: boolean; disabled: boolean; items: number }>("RadioGroup");
export const ToggleGroupContext = inside<{ type: "single" | "multiple"; values: string[]; disabled: boolean; items: number }>("ToggleGroup");
export const ToolbarContext = createContext<{ orientation: "horizontal" | "vertical"; items: number }>({ orientation: "horizontal", items: 0 });
export const SliderContext = inside<{ values: number[]; min: number; max: number; vertical: boolean; disabled: boolean; name?: string; thumbs: number }>("Slider");
export const NavigationContext = inside<{ id: string }>("NavigationMenu");
export const NavigationItem = createContext("");
export const ProgressContext = createContext<{ value?: number | null; max: number }>({ max: 100 });
export const ToastContext = createContext<{ duration?: number; label?: string }>({});
