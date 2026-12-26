<script lang="ts">
  import { SearchInput } from "@/components/ui/search-input";
</script>

<SearchInput aria-label="Search orders" placeholder="Search orders" shortcut="/" onSearch={(text) => search(text)} />
