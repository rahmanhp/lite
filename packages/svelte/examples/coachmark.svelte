<script lang="ts">
  import { Coachmark } from "@/components/ui/coachmark";
</script>

<Coachmark
  bind:open
  steps={[
    { target: "#search", title: "Find anything", description: "Search looks through projects and files." },
    { target: "#new", title: "Start here", description: "A project holds your files.", side: "left" },
  ]}
/>
