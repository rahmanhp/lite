import { Gantt } from "@/components/ui/gantt";

<Gantt
  tasks={[
    { id: "brief", name: "Write the brief", start: "2026-12-14", end: "2026-12-15", progress: 100 },
    { id: "design", name: "Design the pages", start: "2026-12-16", end: "2026-12-24", after: ["brief"] },
  ]}
  onTasksChange={setTasks}
/>
