import { ArchiveStrokeIcon } from "@liteds/icons-react-native";
import { TrashStrokeIcon } from "@liteds/icons-react-native";
import { SwipeRow } from "@/components/ui/swipe-row";

<SwipeRow
  trailing={[
    { label: "Archive", icon: <ArchiveStrokeIcon />, onSelect: archive },
    { label: "Delete", icon: <TrashStrokeIcon />, tone: "danger", onSelect: remove },
  ]}
>
  <MessageRow />
</SwipeRow>
