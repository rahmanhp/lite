<script lang="ts">
  import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
</script>

<Avatar size={40}>
  <AvatarImage src={user.photo} alt={user.name} />
  <AvatarFallback>AP</AvatarFallback>
</Avatar>
