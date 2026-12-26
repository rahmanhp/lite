<script lang="ts">
  import { ModelPicker } from "@/components/ui/model-picker";
  import { chatDemo as c } from "@/content/chat-demo";

  let model = $state<string>(c.models[0].id);
</script>

<ModelPicker bind:value={model} models={[...c.models]} />
