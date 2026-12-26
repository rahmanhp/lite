<script lang="ts">
  import { SignaturePad } from "@/components/ui/signature-pad";
</script>

<SignaturePad onValueChange={(svg) => (signature = svg)} />
