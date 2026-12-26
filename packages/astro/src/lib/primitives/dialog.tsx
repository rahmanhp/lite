/** @jsxImportSource preact */
import { both, createContext, El, Layer, useContext, useId, useRef, useValue, type Props, type ReactNode, type LayerProps } from "./core";

type State = { open: boolean; setOpen: (open: boolean) => void; modal: boolean; contentId: string; titleId: string; textId: string; behind: { current: ReactNode } };
const Context = createContext<State>(null!);
const useDialog = () => useContext(Context);

export type RootProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; modal?: boolean; children?: ReactNode };
export function Root({ open: openProp, defaultOpen = false, onOpenChange, modal = true, children }: RootProps) {
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const id = useId();
  const behind = useRef<ReactNode>(null);
  return <Context.Provider value={{ open, setOpen, modal, contentId: id, titleId: `${id}-title`, textId: `${id}-text`, behind }}>{children}</Context.Provider>;
}
export function Trigger({ onClick, ...props }: Props<"button">) {
  const { open, setOpen, contentId } = useDialog();
  return (
    <El as="button" type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={contentId} data-state={open ? "open" : "closed"} {...props} onClick={both(onClick, () => setOpen(!open))} />
  );
}
export function Close({ onClick, ...props }: Props<"button">) {
  const { setOpen } = useDialog();
  return <El as="button" type="button" {...props} onClick={both(onClick, () => setOpen(false))} />;
}
/** The parts stay where they are in the page: the browser shows them above everything else. */
export function Portal({ children }: { children?: ReactNode; container?: unknown; forceMount?: boolean }) {
  return <>{children}</>;
}
/** The scrim. It is drawn in the layer of the panel that comes after it. */
export function Overlay({ forceMount: _, ...props }: Props<"div"> & { forceMount?: boolean }) {
  const { open, behind } = useDialog();
  behind.current = <El data-state={open ? "open" : "closed"} {...props} style={{ pointerEvents: "auto", ...(props.style as object) }} />;
  return null;
}
export type ContentProps = Props<"div"> & Pick<LayerProps, "onOpenAutoFocus" | "onCloseAutoFocus" | "onEscapeKeyDown" | "onPointerDownOutside" | "onInteractOutside" | "forceMount">;
export function Content({ onOpenAutoFocus, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, forceMount, ref, ...props }: ContentProps) {
  const state = useDialog();
  const { open, setOpen, modal, contentId, titleId, textId } = state;
  return (
    <Layer
      open={open}
      forceMount={forceMount}
      modal={modal}
      behind={state.behind.current}
      onClose={() => setOpen(false)}
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
      onInteractOutside={onInteractOutside}
      panel={(setContent) => (
        <El
          role="dialog"
          id={contentId}
          aria-modal={modal || undefined}
          aria-labelledby={titleId}
          aria-describedby={textId}
          tabIndex={-1}
          data-state={open ? "open" : "closed"}
          {...props}
          ref={(element: HTMLElement | null) => {
            setContent(element);
            if (typeof ref === "function") ref(element as never);
            else if (ref) (ref as { current: unknown }).current = element;
          }}
        />
      )}
    />
  );
}
export function Title(props: Props<"h2">) {
  return <El as="h2" id={useDialog().titleId} {...props} />;
}
export function Description(props: Props<"p">) {
  return <El as="p" id={useDialog().textId} {...props} />;
}
