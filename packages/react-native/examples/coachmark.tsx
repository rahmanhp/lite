import { type ComponentRef, useRef, useState } from "react";
import type { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Coachmark } from "@/components/ui/coachmark";

const files = useRef<ComponentRef<typeof View>>(null);
const create = useRef<ComponentRef<typeof View>>(null);
const [open, setOpen] = useState(true);

<Button ref={files}>Files</Button>
<Button ref={create}>New project</Button>
<Coachmark
  open={open}
  onOpenChange={setOpen}
  steps={[
    { target: files, title: "Your files", description: "Everything you upload is here." },
    { target: create, title: "Start here", description: "A project holds your files." },
  ]}
/>
