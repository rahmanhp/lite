<script lang="ts">
  import { Combobox } from "@/components/ui/combobox";
</script>

<Combobox
  aria-label="Country"
  placeholder="Search countries"
  emptyText="No country found."
  options={[
    { value: "id", label: "Indonesia" },
    { value: "jp", label: "Japan" },
  ]}
/>
