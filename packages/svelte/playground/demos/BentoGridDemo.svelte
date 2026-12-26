<script lang="ts">
  import { picture } from "./live-effects";
  import Note from "./Note.svelte";
  import { BellStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-svelte";
  import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
  import { DeviceMock } from "@/components/ui/device-mock";
  import { DotPattern } from "@/components/ui/dot-pattern";
  import { GridPattern } from "@/components/ui/grid-pattern";
  import { Kbd } from "@/components/ui/kbd";
  import { effectsDemo as c } from "@/content/effects-demo";

  const [themes, keyboard, screens, alerts] = c.bento.items;
</script>

<BentoGrid>
  <BentoCard {...screens} columns={2} href="#layout">
    <DotPattern fade="none" />
    <div class="absolute inset-x-6 top-6">
      <DeviceMock device="browser" url={c.device.url} class="max-w-none">
        {@render picture(0, "h-28 w-full")}
      </DeviceMock>
    </div>
  </BentoCard>
  <BentoCard {...themes} icon={undefined}>
    <span class="flex items-center gap-3">
      <span
        class="flex size-14 items-center justify-center rounded-xl border border-line bg-(--liteds-white) text-(--liteds-neutral-950) shadow-md"
      >
        <SunStrokeIcon aria-hidden="true" class="size-6" />
      </span>
      <span
        class="flex size-14 items-center justify-center rounded-xl border border-(--liteds-neutral-800) bg-(--liteds-neutral-950) text-(--liteds-white) shadow-md"
      >
        <MoonStrokeIcon aria-hidden="true" class="size-6" />
      </span>
    </span>
  </BentoCard>
  <BentoCard {...keyboard}>
    <span class="flex gap-2">
      {#each c.bento.keys as key (key)}
        <Kbd>
          {key}
        </Kbd>
      {/each}
    </span>
  </BentoCard>
  <BentoCard {...alerts} columns={2}>
    <GridPattern size={32} />
    <Note title={c.bento.notice.title} text={c.bento.notice.text} class="relative w-64">
      {#snippet icon()}
        <BellStrokeIcon />
      {/snippet}
    </Note>
  </BentoCard>
</BentoGrid>
