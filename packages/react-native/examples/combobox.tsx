import { Combobox } from "@/components/ui/combobox";

<Combobox
  aria-label="Country"
  placeholder="Search countries"
  emptyText="No country found."
  options={[
    { value: "id", label: "Indonesia" },
    { value: "jp", label: "Japan" },
  ]}
/>
