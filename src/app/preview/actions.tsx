import NextLink from "next/link";
import { ArrowRightStrokeIcon, HeartStrokeIcon, HeartSolidIcon, PlusStrokeIcon, StarStrokeIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { IconButton } from "@/components/ui/icon-button";
import { Link } from "@/components/ui/link";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const SIZES = ["sm", "md", "lg"] as const;
const s = copy.sections;

/** Wave 1 (C1 Actions): Button, Icon Button, Link, Toggle, Toggle Group, Button Group. */
export function ActionsPreview() {
  return (
    <>
      <PreviewSection id="button" title={s.button.title}>
        {(["primary", "secondary", "ghost", "danger"] as const).map((variant) => (
          <PreviewRow key={variant} label={s.button.variants[variant]}>
            {SIZES.map((size) => (
              <Button key={size} variant={variant} size={size}>
                {s.button.label}
              </Button>
            ))}
            <Button variant={variant}>
              <PlusStrokeIcon />
              {s.button.withIcon}
            </Button>
            <Button variant={variant} disabled>
              {copy.states.disabled}
            </Button>
          </PreviewRow>
        ))}
        <PreviewRow label="asChild">
          <Button asChild variant="secondary">
            <NextLink href="/">
              {s.button.asLink}
              <ArrowRightStrokeIcon />
            </NextLink>
          </Button>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="icon-button" title={s.iconButton.title}>
        {(["primary", "secondary", "ghost"] as const).map((variant) => (
          <PreviewRow key={variant} label={s.iconButton.variants[variant]}>
            {SIZES.map((size) => (
              <IconButton key={size} variant={variant} size={size} aria-label={s.iconButton.label}>
                <StarStrokeIcon />
              </IconButton>
            ))}
            <IconButton variant={variant} aria-label={s.iconButton.label} disabled>
              <StarStrokeIcon />
            </IconButton>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="link" title={s.link.title}>
        {(["default", "muted"] as const).map((tone) => (
          <PreviewRow key={tone} label={s.link.tones[tone]}>
            <Link tone={tone} asChild>
              <NextLink href="/">{s.link.label}</NextLink>
            </Link>
            <Link tone={tone} asChild>
              <NextLink href="/">
                {s.link.label}
                <ArrowRightStrokeIcon />
              </NextLink>
            </Link>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="toggle" title={s.toggle.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <Toggle size={size}>
              <HeartStrokeIcon />
              {s.toggle.label}
            </Toggle>
            <Toggle size={size} defaultPressed>
              <HeartSolidIcon />
              {s.toggle.label}
            </Toggle>
            <Toggle size={size} disabled>
              <HeartStrokeIcon />
              {copy.states.disabled}
            </Toggle>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="toggle-group" title={s.toggleGroup.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <ToggleGroup type="single" size={size} defaultValue="list" aria-label={s.toggleGroup.label}>
              {(["list", "board", "calendar"] as const).map((value) => (
                <ToggleGroupItem key={value} value={value}>
                  {s.toggleGroup.options[value]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="button-group" title={s.buttonGroup.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <ButtonGroup size={size} aria-label={s.buttonGroup.label}>
              {(["day", "week", "month"] as const).map((value) => (
                <ButtonGroupItem key={value} aria-pressed={value === "week"}>
                  {s.buttonGroup.options[value]}
                </ButtonGroupItem>
              ))}
            </ButtonGroup>
          </PreviewRow>
        ))}
      </PreviewSection>
    </>
  );
}
