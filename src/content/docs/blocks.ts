/**
 * The blocks by category, in sidebar order. The names are the same on every platform; which platforms have a block comes
 * from the source files (`platform-items.json`, written by `npm run nav`). `native` marks a block that only the native
 * packages have. The line under each title is in `src/content/blocks.ts`.
 */
export type BlockPage = { slug: string; label: string; native?: true };
export type BlockCategory = { slug: string; label: string; description: string; figma?: string; blocks: BlockPage[] };

export const BLOCK_CATEGORIES: BlockCategory[] = [
  {
    slug: "authentication",
    label: "Authentication",
    description:
      "Sign-in and account screens with clear labels, helpful errors and room for single sign-on.",
    figma: "236:22039",
    blocks: [
      { slug: "sign-in", label: "Sign in" },
      { slug: "sign-up", label: "Sign up" },
      { slug: "reset-password", label: "Reset password" },
      { slug: "two-step", label: "Two-step code" },
      { slug: "single-sign-on", label: "Single sign-on" },
      { slug: "accept-invite", label: "Accept an invite" },
      { slug: "verify-email", label: "Verify your email" },
      { slug: "account-switcher", label: "Account switcher" },
    ],
  },
  {
    slug: "onboarding",
    label: "Onboarding",
    description:
      "Help people reach their first success fast: a warm welcome, a few steps, the right plan and a clear checklist.",
    figma: "236:22413",
    blocks: [
      { slug: "welcome", label: "Welcome" },
      { slug: "setup-steps", label: "Steps" },
      { slug: "checklist", label: "Checklist" },
      { slug: "choose-plan", label: "Choose a plan" },
      { slug: "invite-team", label: "Invite your team" },
      { slug: "welcome-steps", label: "Welcome steps", native: true },
      { slug: "whats-new", label: "What’s new", native: true },
    ],
  },
  {
    slug: "dashboard",
    label: "Dashboard",
    description:
      "Show what changed and what needs attention. Numbers first, details one click away.",
    figma: "236:22721",
    blocks: [
      { slug: "stat-cards", label: "Stats" },
      { slug: "chart-activity", label: "Chart with activity" },
      { slug: "invoice-table", label: "Table" },
      { slug: "stats-overview", label: "Stats overview", native: true },
      { slug: "recent-activity", label: "Recent activity", native: true },
    ],
  },
  {
    slug: "analytics",
    label: "Analytics",
    description:
      "Screens for numbers: a dashboard, one metric in full, goals, periods side by side, funnels, cohorts and the status of your services.",
    blocks: [
      { slug: "analytics-dashboard", label: "Analytics dashboard" },
      { slug: "metric-detail", label: "Metric detail" },
      { slug: "goals-progress", label: "Goals and progress" },
      { slug: "period-comparison", label: "Period comparison" },
      { slug: "conversion-funnel", label: "Conversion funnel" },
      { slug: "cohort-retention", label: "Cohort retention" },
      { slug: "service-status", label: "Service status" },
    ],
  },
  {
    slug: "data-and-settings",
    label: "Data & settings",
    description:
      "Forms and tables that stay readable as they grow: details on demand, clear roles and an import that shows mistakes first.",
    figma: "238:4713",
    blocks: [
      { slug: "account-settings", label: "Settings page" },
      { slug: "team-members", label: "Data table" },
      { slug: "record-panel", label: "Record panel" },
      { slug: "csv-import", label: "CSV import" },
      { slug: "expandable-table", label: "Expandable table" },
      { slug: "roles-permissions", label: "Roles and permissions" },
      { slug: "access-requests", label: "Access requests" },
      { slug: "people-directory", label: "People directory" },
      { slug: "saved-views", label: "Saved views table" },
      { slug: "bulk-edit", label: "Bulk edit list" },
      { slug: "column-chooser", label: "Column chooser" },
      { slug: "editable-sheet", label: "Editable sheet" },
      { slug: "audit-log", label: "Audit log" },
      { slug: "filtered-list", label: "Filtered list", native: true },
    ],
  },
  {
    slug: "settings",
    label: "Settings",
    description:
      "One screen for each group of settings: save when something changes, explain what it does and make risky steps hard to do by accident.",
    blocks: [
      { slug: "profile-settings", label: "Profile" },
      { slug: "notification-settings", label: "Notifications" },
      { slug: "security-settings", label: "Security" },
      { slug: "appearance-settings", label: "Appearance" },
      { slug: "workspace-settings", label: "Workspace" },
      { slug: "connected-apps", label: "Connected apps" },
      { slug: "privacy-data", label: "Privacy and data" },
      { slug: "api-keys", label: "API keys" },
    ],
  },
  {
    slug: "screen-states",
    label: "Screen states",
    description:
      "What people see when there is nothing to show yet: say what happened, keep their work safe and give the next step.",
    blocks: [
      { slug: "no-results", label: "No results" },
      { slug: "load-error", label: "Load error" },
      { slug: "access-denied", label: "Access denied" },
      { slug: "offline", label: "Offline" },
      { slug: "update-required", label: "Update required" },
      { slug: "loading-page", label: "Loading page" },
      { slug: "permission-request", label: "Permission request" },
      { slug: "limit-reached", label: "Limit reached" },
      { slug: "product-tour", label: "Product tour" },
      { slug: "empty-state", label: "Empty state", native: true },
    ],
  },
  {
    slug: "ai-chat",
    label: "AI chat",
    description:
      "Whole screens for an assistant: a chat app, answers people can check, and control over what it knows and remembers.",
    blocks: [
      { slug: "chat-app", label: "Chat app" },
      { slug: "assistant-home", label: "Assistant home" },
      { slug: "answer-with-sources", label: "Answer with sources" },
      { slug: "assistant-panel", label: "Assistant panel" },
      { slug: "share-conversation", label: "Share a chat" },
      { slug: "assistant-memory", label: "Assistant memory" },
      { slug: "knowledge-sources", label: "Knowledge sources" },
      { slug: "voice-assistant", label: "Voice assistant" },
      { slug: "research-report", label: "Research report" },
      { slug: "image-studio", label: "Image studio" },
      { slug: "writing-assistant", label: "Writing assistant" },
    ],
  },
  {
    slug: "ai-agents",
    label: "AI agents",
    description:
      "Screens for agents that work on their own: see what they do, say yes before it matters and find out why a run failed.",
    blocks: [
      { slug: "agent-overview", label: "Agent overview" },
      { slug: "approvals-inbox", label: "Approvals inbox" },
      { slug: "agent-workspace", label: "Agent workspace" },
      { slug: "run-trace", label: "Run trace" },
      { slug: "workflow-builder", label: "Workflow builder" },
      { slug: "agent-setup", label: "Agent setup" },
      { slug: "ai-usage", label: "AI usage and spend" },
    ],
  },
  {
    slug: "collaboration",
    label: "Collaboration",
    description:
      "Working on the same thing: who can see it, and when to meet about it.",
    blocks: [
      { slug: "share-dialog", label: "Share dialog" },
      { slug: "book-meeting", label: "Book a meeting" },
      { slug: "note-editor", label: "Note editor" },
      { slug: "notifications-inbox", label: "Notifications inbox" },
      { slug: "mail-inbox", label: "Mail inbox" },
      { slug: "kanban-board", label: "Kanban board" },
      { slug: "project-home", label: "Project home" },
      { slug: "team-calendar", label: "Team calendar" },
      { slug: "file-browser", label: "File browser" },
      { slug: "task-detail", label: "Task detail" },
      { slug: "project-timeline", label: "Project timeline" },
      { slug: "document-review", label: "Document review" },
    ],
  },
  {
    slug: "billing",
    label: "Billing",
    description:
      "Money without surprises: how people pay, what they paid and what to do when a payment fails.",
    blocks: [
      { slug: "payment-methods", label: "Payment methods" },
      { slug: "billing-history", label: "Billing history" },
      { slug: "plan-usage", label: "Plan and usage" },
      { slug: "upgrade", label: "Upgrade", native: true },
    ],
  },
  {
    slug: "shop",
    label: "Shop",
    description:
      "From looking around to paying: clear prices, a cart that forgives mistakes and reviews people can trust.",
    blocks: [
      { slug: "product-catalog", label: "Product catalog" },
      { slug: "cart", label: "Cart" },
      { slug: "checkout", label: "Checkout" },
      { slug: "product-reviews", label: "Product reviews" },
      { slug: "product-detail", label: "Product detail" },
      { slug: "orders", label: "Orders" },
      { slug: "order-tracking", label: "Order tracking" },
    ],
  },
  {
    slug: "content",
    label: "Content",
    description:
      "Screens around people and what they write: profiles, direct messages and a help center.",
    blocks: [
      { slug: "user-profile", label: "User profile" },
      { slug: "direct-messages", label: "Direct messages" },
      { slug: "help-center", label: "Help center" },
      { slug: "search-page", label: "Search page" },
      { slug: "feedback-survey", label: "Feedback survey" },
      { slug: "photo-gallery", label: "Photo gallery" },
      { slug: "article-reader", label: "Article reader" },
      { slug: "social-feed", label: "Social feed" },
      { slug: "audio-page", label: "Audio player page" },
      { slug: "video-page", label: "Video page" },
    ],
  },
  {
    slug: "marketing",
    label: "Marketing",
    description:
      "Sections for product sites, from the header to the footer: a strong hero, honest pricing, articles and ways to get in touch.",
    figma: "238:5047",
    blocks: [
      { slug: "hero", label: "Hero" },
      { slug: "feature-grid", label: "Features" },
      { slug: "pricing", label: "Pricing" },
      { slug: "faq", label: "FAQ" },
      { slug: "site-header", label: "Site header" },
      { slug: "site-footer", label: "Site footer" },
      { slug: "call-to-action", label: "Call to action" },
      { slug: "integrations", label: "Integrations" },
      { slug: "blog-list", label: "Blog list" },
      { slug: "changelog", label: "Changelog" },
      { slug: "contact", label: "Contact" },
      { slug: "newsletter", label: "Newsletter" },
      { slug: "about-team", label: "About and team" },
      { slug: "cookie-consent", label: "Cookie consent" },
      { slug: "waitlist", label: "Waitlist" },
      { slug: "numbers-section", label: "Numbers section" },
      { slug: "plan-comparison", label: "Plan comparison" },
      { slug: "logo-wall", label: "Logo wall" },
      { slug: "testimonials", label: "Testimonials" },
      { slug: "bento-features", label: "Bento features" },
      { slug: "app-download", label: "App download" },
      { slug: "animated-hero", label: "Animated hero" },
    ],
  },
  {
    slug: "app-patterns",
    label: "App patterns",
    description:
      "Pieces every app needs: the shell around it, empty states, confirm dialogs, a command palette and a 404 page.",
    figma: "238:5374",
    blocks: [
      { slug: "empty-projects", label: "Empty state" },
      { slug: "confirm-delete", label: "Confirm dialog" },
      { slug: "command-palette", label: "Command palette" },
      { slug: "toasts", label: "Notifications" },
      { slug: "app-shell", label: "App shell" },
      { slug: "not-found", label: "Not found" },
      { slug: "help", label: "Help", native: true },
      { slug: "feedback", label: "Feedback", native: true },
    ],
  },
  {
    slug: "adaptive",
    label: "Adaptive",
    description:
      "Blocks that follow the space they get: compact on phones, medium on tablets and expanded on large screens.",
    figma: "420:25732",
    blocks: [
      { slug: "list-detail", label: "List and detail" },
      { slug: "tabletop", label: "Tabletop", native: true },
    ],
  },
];
