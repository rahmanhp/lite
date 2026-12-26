<script module lang="ts">
  import * as I from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { agentDemo } from "@/content/agent-demo";
  import { cn } from "@/lib/cn";
  export { form, model, tool, mail, comment, done, backup, file, join, flag, users, buildings, icon, icon2, icon3, picture, person };
</script>

{#snippet form()}<I.FileTextStrokeIcon />{/snippet}
{#snippet model()}<I.SparkleStrokeIcon />{/snippet}
{#snippet tool()}<I.WrenchStrokeIcon />{/snippet}
{#snippet mail()}<I.EnvelopeStrokeIcon />{/snippet}
{#snippet comment()}<I.ChatCircleStrokeIcon />{/snippet}
{#snippet done()}<I.CheckStrokeIcon />{/snippet}
{#snippet backup()}<I.CloudCheckStrokeIcon />{/snippet}
{#snippet file()}<I.FileStrokeIcon />{/snippet}
{#snippet join()}<I.PlusStrokeIcon />{/snippet}
{#snippet flag()}<I.FlagStrokeIcon />{/snippet}
{#snippet users()}<I.UsersStrokeIcon />{/snippet}
{#snippet buildings()}<I.BuildingsStrokeIcon />{/snippet}
{#snippet icon(open: boolean)}{#if open}<I.FolderOpenStrokeIcon />{:else}<I.FolderStrokeIcon />{/if}{/snippet}
{#snippet icon2()}<I.FileTextStrokeIcon />{/snippet}
{#snippet icon3()}<I.FileCodeStrokeIcon />{/snippet}
{#snippet picture(i: number, className: string, alt: string = "")}<img
    src={agentDemo.images.items[i].src}
    {alt}
    class={cn("object-cover", className)}
  />{/snippet}
{#snippet person(quote: { initials: string }, size: 32 | 40 = 40)}<Avatar {size}>
    <AvatarFallback>{quote.initials}</AvatarFallback>
  </Avatar>{/snippet}
