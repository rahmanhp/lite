<script lang="ts">
  import { Poll } from "@/components/ui/poll";
</script>

<Poll question="Where should we have lunch?" options={[{ id: "pizza", label: "Pizza place", votes: 8 }]} onVote={(ids) => vote(ids)} />
