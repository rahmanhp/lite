<script lang="ts">
  import { PasswordInput } from "@/components/ui/password-input";
</script>

<PasswordInput bind:value={password} id="password" rules={[{ label: "At least 8 characters", pattern: ".{8,}" }]} />
