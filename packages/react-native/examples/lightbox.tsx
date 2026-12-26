import { useState } from "react";
import { Lightbox } from "@/components/ui/lightbox";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

const [open, setOpen] = useState<number | null>(null);

<Pressable onPress={() => setOpen(0)}>
  <Text>…</Text>
</Pressable>
<Lightbox images={[{ src, alt: "Hills at dawn" }]} index={open} onIndexChange={setOpen} />
