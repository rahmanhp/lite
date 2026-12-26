<script lang="ts">
  import { LinkSimpleStrokeIcon } from "@liteds/icons-svelte";
  import type { Editor } from "@tiptap/core";
  import { Toolbar } from "bits-ui";
  import { Button } from "../button";
  import { IconButton } from "../icon-button";
  import { Input } from "../input";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import { type Labels, readLink, toolStyle } from "./rich-text-editor";

  /** The link button and its small form: the address, Apply, and Remove when there is a link. */
  let { editor, pressed, disabled, labels: l }: { editor: Editor | null; pressed: boolean; disabled: boolean; labels: Labels } = $props();

  let open = $state(false);
  let address = $state("");
  const apply = (next: string) => {
    const chain = editor?.chain().focus().extendMarkRange("link");
    const link = readLink(next);
    if (!chain || !editor) return;
    if (link === "") chain.unsetLink().run();
    // With nothing selected, the address itself becomes the text.
    else if (editor.state.selection.empty && !pressed)
      chain.insertContent({ type: "text", text: next.trim(), marks: [{ type: "link", attrs: { href: link } }] }).run();
    else chain.setLink({ href: link }).run();
    open = false;
  };
</script>

<Popover
  {open}
  onOpenChange={(next) => {
    if (next) address = (editor?.getAttributes("link").href as string | undefined) ?? "";
    open = next;
  }}
>
  <Toolbar.Button>
    {#snippet child({ props })}
      <PopoverTrigger {...props}>
        {#snippet child({ props })}
          <IconButton {...props} size="sm" aria-label={l.link} title={l.link} {disabled} class={toolStyle(pressed)}>
            <LinkSimpleStrokeIcon />
          </IconButton>
        {/snippet}
      </PopoverTrigger>
    {/snippet}
  </Toolbar.Button>
  <PopoverContent aria-label={l.link} collisionPadding={16} onCloseAutoFocus={(event) => event.preventDefault()} class="w-72">
    <!-- Not a form: the editor is often inside one, and forms can't be nested. -->
    <Input
      aria-label={l.address}
      placeholder="https://"
      inputmode="url"
      value={address}
      oninput={(event) => (address = event.currentTarget.value)}
      onkeydown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.stopPropagation();
        apply(address);
      }}
    />
    <div class="flex justify-end gap-2">
      {#if pressed}
        <Button size="sm" variant="ghost" onclick={() => apply("")}>
          {l.removeLink}
        </Button>
      {/if}
      <Button size="sm" disabled={readLink(address) === ""} onclick={() => apply(address)}>
        {l.apply}
      </Button>
    </div>
  </PopoverContent>
</Popover>
