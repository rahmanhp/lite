import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";

<AgentCard
  name="Researcher"
  status="running"
  activity="Reading 6 of 14 pages"
  tools={["Search", "Browser"]}
  facts={[{ label: "Time", value: "1m 12s" }]}
  actions={
    <Button size="sm" variant="secondary">
      Stop
    </Button>
  }
/>
