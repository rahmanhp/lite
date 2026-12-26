<script lang="ts">
  import { NotificationCenter } from "@/components/ui/notification-center";
</script>

<NotificationCenter
  items={[{ id: "1", title: "Ayu left a comment", time: "5 min ago", unread: true }]}
  onSelect={open}
  onMarkAllRead={markAll}
/>
