<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { TextMorph } from "@/components/ui/text-morph";
</script>

<Button onclick={save} class="min-w-24">
  <TextMorph text={saving ? "Saving" : saved ? "Saved" : "Save"} />
</Button>
