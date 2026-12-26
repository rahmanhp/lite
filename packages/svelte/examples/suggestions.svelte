<script lang="ts">
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";
</script>

<Suggestions aria-label="Suggestions">
  <Suggestion onSelect={send}>Plan my week</Suggestion>
  <Suggestion onSelect={send}>Draft a reply</Suggestion>
</Suggestions>
