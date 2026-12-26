<script lang="ts">
  import { Countdown } from "@/components/ui/countdown";
</script>

<Countdown to="2027-03-14T09:00:00+07:00" onEnd={refresh} />
<Countdown to={expiresAt} variant="inline" units={["minutes", "seconds"]} />
