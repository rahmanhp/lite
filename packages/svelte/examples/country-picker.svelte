<script lang="ts">
  import { CountryPicker } from "@/components/ui/country-picker";
</script>

<CountryPicker bind:value={country} aria-label="Country" suggested={["ID", "SG"]} />
