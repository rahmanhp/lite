import { MentionInput } from "@/components/ui/mention-input";

<MentionInput
  aria-label="Comment"
  people={[{ id: "ayu", name: "Ayu Pratama", detail: "Design" }]}
  value={text}
  onValueChange={(text, mentioned) => update(text, mentioned)}
/>
