import { PeoplePicker } from "@/components/ui/people-picker";

<PeoplePicker
  aria-label="Invite"
  people={[{ id: "ayu", name: "Ayu Pratama", detail: "Design" }]}
  value={invited}
  onValueChange={setInvited}
/>
