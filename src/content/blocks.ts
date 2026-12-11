/**
 * Copy of the block frames on the docs pages (`BlockPreview`), from the Figma Application pages `Blocks / …`. The
 * blocks themselves (`src/components/blocks/`) hold their own example text, like shadcn blocks, so a copied file
 * works on its own.
 */
export const blocks = {
  frame: {
    preview: "Preview",
    code: "Code",
    copy: "Copy code",
    copyBlock: (title: string) => `Copy ${title} code`,
    copied: "Copied",
    file: (name: string) => `${name}.tsx`,
    views: "Block view",
    canvas: (title: string) => `${title} preview`,
  },

  /** The header of each block's frame on its docs page: title and one line on what it shows. */
  headers: {
    "sign-in": ["Sign in", "Email and password with SSO"],
    "sign-up": ["Sign up", "Split layout with a product message"],
    "reset-password": ["Reset password", "Error state with recovery"],
    "two-step": ["Verify it is you", "Six-digit code"],
    welcome: ["Welcome", "First screen after sign-up"],
    "setup-steps": ["Set up your workspace", "Stepper with a form"],
    checklist: ["Getting started checklist", "Progress and next steps"],
    "stat-cards": ["Stat cards", "Four key numbers with change"],
    "chart-activity": ["Overview", "Chart and recent activity"],
    "invoice-table": ["Recent invoices", "Searchable table with status"],
    "account-settings": ["Account settings", "Side navigation with grouped rows"],
    "team-members": ["Team members", "Filters, status and actions"],
    hero: ["Hero", "Headline, actions and proof"],
    "feature-grid": ["Feature grid", "Three features with icons"],
    pricing: ["Pricing", "Three plans, one highlighted"],
    "empty-projects": ["No projects yet", "First-run empty state"],
    "confirm-delete": ["Delete project", "Destructive action with a named target"],
    "command-palette": ["Command palette", "Search everything with ⌘K"],
    toasts: ["Toasts", "Confirm, then get out of the way"],
    "list-detail": ["Projects", "List and detail that follow the space"],
  },
} as const;
