import { Kanban } from "@/components/ui/kanban";

<Kanban
  columns={[
    { id: "todo", title: "To do" },
    { id: "doing", title: "In progress", tone: "blue", limit: 2 },
  ]}
  cards={cards}
  onCardsChange={setCards}
/>
