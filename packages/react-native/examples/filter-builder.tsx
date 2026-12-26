import { useState } from "react";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";

const [filters, setFilters] = useState<FilterGroup>({ id: "root", match: "all", rules: [] });

<FilterBuilder
  fields={[
    { id: "name", label: "Name", type: "text" },
    { id: "status", label: "Status", type: "select", options: [{ value: "open", label: "Open" }] },
  ]}
  value={filters}
  onValueChange={setFilters}
/>
