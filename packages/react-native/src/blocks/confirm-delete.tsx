import { TrashStrokeIcon } from "@liteds/icons-react-native";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  open: "Delete project",
  title: "Delete “Website redesign”?",
  text: "This removes the project and its 24 files for everyone. You cannot undo this.",
  cancel: "Cancel",
  action: "Delete project",
} as const;

/** Asks before a change that cannot be undone, and names what it affects. */
export function ConfirmDelete() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="danger">
          <TrashStrokeIcon />
          {content.open}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{content.title}</AlertDialogTitle>
        <AlertDialogDescription>{content.text}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>{content.cancel}</AlertDialogCancel>
          <AlertDialogAction tone="destructive">{content.action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
