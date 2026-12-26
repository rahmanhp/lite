import { Component, Directive, computed, inject, input, output, signal } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";

/** Figma `Web / Avatar`: Initials (`primary-subtle` + `link`), Image, Icon (`muted`); 24, 32, 40, 56. */
export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-link select-none",
  {
    variants: {
      size: {
        24: "size-6 text-caption-xs [&_svg]:size-3",
        32: "size-8 text-caption font-semibold [&_svg]:size-4",
        40: "size-10 text-caption font-semibold [&_svg]:size-5",
        56: "size-14 text-body font-medium [&_svg]:size-7",
      },
    },
    defaultVariants: { size: 32 },
  },
);

export type AvatarSize = VariantProps<typeof avatarVariants>["size"];

@Directive({ selector: "[liteAvatar]", host: { "data-slot": "avatar", "[class]": "classes()" } })
export class Avatar {
  readonly size = input<AvatarSize>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(avatarVariants({ size: this.size() }), this.userClass()));
  /** The picture is there: no initials. */
  readonly loaded = signal(false);
}

/** Needs an `alt` (the person's name), or `alt=""` when the name is written next to it. */
@Directive({
  selector: "img[liteAvatarImage]",
  host: {
    "data-slot": "avatar-image",
    "[class]": "classes()",
    "[attr.hidden]": "avatar.loaded() ? null : ''",
    "(load)": "set(true)",
    "(error)": "set(false)",
  },
})
export class AvatarImage {
  protected readonly avatar = inject(Avatar);
  private readonly element = hostElement<HTMLImageElement>();
  readonly loadingStatusChange = output<"loaded" | "error">();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("size-full object-cover", this.userClass()));

  protected set(loaded: boolean) {
    this.avatar.loaded.set(loaded);
    this.loadingStatusChange.emit(loaded ? "loaded" : "error");
  }
  ngAfterViewInit() {
    // From the cache, or before the page woke up.
    if (this.element.complete && this.element.naturalWidth) this.set(true);
  }
  ngOnDestroy() {
    this.avatar.loaded.set(false);
  }
}

/** Initials, or an icon (`muted` background) while the image loads or when there is none. */
@Component({
  selector: "[liteAvatarFallback]",
  host: {
    "data-slot": "avatar-fallback",
    "[class]": "classes()",
    "[attr.hidden]": "avatar.loaded() ? '' : null",
    "[style.display]": "avatar.loaded() ? 'none' : null",
  },
  template: `<ng-content />`,
})
export class AvatarFallback {
  protected readonly avatar = inject(Avatar);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex size-full items-center justify-center has-[svg]:bg-muted has-[svg]:text-fg-muted", this.userClass()),
  );
}

/** Figma `Web / Avatar Group`: overlapping by 8px, each with a 2px `bg` ring. */
@Directive({ selector: "[liteAvatarGroup]", host: { "data-slot": "avatar-group", "[class]": "classes()" } })
export class AvatarGroup {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex -space-x-2 [&>*]:ring-2 [&>*]:ring-bg", this.userClass()));
}

/** The "+3" bubble at the end of a group. */
@Directive({ selector: "[liteAvatarGroupCount]", host: { "data-slot": "avatar-group-count", "[class]": "classes()" } })
export class AvatarGroupCount {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-caption font-semibold text-fg-muted",
      this.userClass(),
    ),
  );
}
