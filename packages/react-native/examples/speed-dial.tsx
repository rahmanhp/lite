import { NoteTextStrokeIcon } from "@liteds/icons-react-native";
import { CameraStrokeIcon } from "@liteds/icons-react-native";
import { SpeedDial } from "@/components/ui/speed-dial";

<SpeedDial
  aria-label="Create"
  actions={[
    { label: "New note", icon: <NoteTextStrokeIcon />, onSelect: createNote },
    { label: "Upload a photo", icon: <CameraStrokeIcon />, onSelect: upload },
  ]}
  style={{ position: "absolute", right: 16, bottom: 16 }}
/>
