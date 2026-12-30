import type { PlatformId } from "../../lib/platforms";

type Lead = { description: (total: number) => string; figma?: string };

/** The words of the pages that every platform has: how to set it up, its components and its blocks. */
export const PLATFORM_PAGES: Record<PlatformId, { setUp: { label: string; title: string; description: string }; components: Lead; blocks: Lead }> = {
  web: {
    setUp: {
      label: "Set up the web",
      title: "Set up Lite for the web",
      description: "Run one command in a React, Vue, Svelte, Angular or Astro project, then add the components you need.",
    },
    components: {
      figma: "236:5883",
      description: (total) => `${total} components for React, Vue, Svelte, Angular and Astro. Copy the code or install it with one command.`,
    },
    blocks: {
      figma: "236:21740",
      description: (total) => `${total} ready-made screens and sections, built from Lite components. Install one and connect it to your data.`,
    },
  },
  ios: {
    setUp: {
      label: "Set up iOS and iPadOS",
      title: "Set up Lite for iOS and iPadOS",
      description: "Add one Swift package in Xcode and set the theme once. It needs iOS or iPadOS 16.",
    },
    components: {
      figma: "236:19191",
      description: (total) => `${total} components for iPhone and iPad: the system’s own SwiftUI controls and new ones, in Lite colors.`,
    },
    blocks: { description: (total) => `${total} ready-made SwiftUI screens for iPhone and iPad, built from Lite components. Add one and connect it to your data.` },
  },
  macos: {
    setUp: {
      label: "Set up macOS",
      title: "Set up Lite for macOS",
      description: "Add one Swift package in Xcode and set the theme once. It needs macOS 13.",
    },
    components: {
      figma: "236:19700",
      description: (total) => `${total} components for Mac apps: the system’s own SwiftUI controls and new ones, in Lite colors.`,
    },
    blocks: { description: (total) => `${total} ready-made SwiftUI screens and windows for the Mac, built from Lite components. Add one and connect it to your data.` },
  },
  android: {
    setUp: {
      label: "Set up Android",
      title: "Set up Lite for Android",
      description: "Add one Gradle dependency and wrap your app in the Lite theme. It needs Android 6 (API 23).",
    },
    components: {
      figma: "236:20266",
      description: (total) => `${total} components for Jetpack Compose: the Material 3 controls and new ones, in Lite colors.`,
    },
    blocks: { description: (total) => `${total} ready-made Compose screens for Android phones and tablets, built from Lite components. Add one and connect it to your data.` },
  },
  windows: {
    setUp: {
      label: "Set up Windows",
      title: "Set up Lite for Windows",
      description: "Add one NuGet package and merge its resources in App.xaml. It needs the Windows App SDK with WinUI 3.",
    },
    components: {
      figma: "236:20770",
      description: (total) => `${total} components for WinUI 3: the system’s own controls and new ones, in Lite colors.`,
    },
    blocks: { description: (total) => `${total} ready-made WinUI 3 screens and dialogs for Windows, built from Lite components. Add one and connect it to your data.` },
  },
  "react-native": {
    setUp: {
      label: "Set up React Native",
      title: "Set up Lite for React Native and Expo",
      description: "Run one command in an Expo or React Native app, then add the components you need. It needs no Tailwind CSS.",
    },
    components: { description: (total) => `${total} components for iPhone, iPad and Android from one codebase, with sizes and gestures made for touch.` },
    blocks: { description: (total) => `${total} ready-made screens for React Native and Expo, built from Lite components. Add one and connect it to your data.` },
  },
};
