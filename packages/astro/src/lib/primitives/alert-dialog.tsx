/** @jsxImportSource preact */
import { Close, Content as DialogContent, type ContentProps } from "./dialog";

export { Close as Action, Close as Cancel, Description, Overlay, Portal, Root, Title, Trigger } from "./dialog";
export { Close };

/** A press outside does not close it, and the focus starts on Cancel, the safe answer. */
export function Content(props: ContentProps) {
  return <DialogContent role="alertdialog" onPointerDownOutside={(event) => event.preventDefault()} {...props} />;
}
