import type { ComponentType } from "react";
import { AccountSettings } from "./account-settings";
import { ChartActivity } from "./chart-activity";
import { Checklist } from "./checklist";
import { CommandPalette } from "./command-palette";
import { ConfirmDelete } from "./confirm-delete";
import { EmptyProjects } from "./empty-projects";
import { FeatureGrid } from "./feature-grid";
import { Hero } from "./hero";
import { InvoiceTable } from "./invoice-table";
import { ListDetail } from "./list-detail";
import { Pricing } from "./pricing";
import { ResetPassword } from "./reset-password";
import { SetupSteps } from "./setup-steps";
import { SignIn } from "./sign-in";
import { SignUp } from "./sign-up";
import { StatCards } from "./stat-cards";
import { TeamMembers } from "./team-members";
import { Toasts } from "./toasts";
import { TwoStep } from "./two-step";
import { Welcome } from "./welcome";

/** Every block by id; the id is also its file name (`src/components/blocks/<id>.tsx`), shown in the Code tab. */
export const BLOCKS = {
  "sign-in": SignIn,
  "sign-up": SignUp,
  "reset-password": ResetPassword,
  "two-step": TwoStep,
  welcome: Welcome,
  "setup-steps": SetupSteps,
  checklist: Checklist,
  "stat-cards": StatCards,
  "chart-activity": ChartActivity,
  "invoice-table": InvoiceTable,
  "account-settings": AccountSettings,
  "team-members": TeamMembers,
  hero: Hero,
  "feature-grid": FeatureGrid,
  pricing: Pricing,
  "empty-projects": EmptyProjects,
  "confirm-delete": ConfirmDelete,
  "command-palette": CommandPalette,
  toasts: Toasts,
  "list-detail": ListDetail,
} satisfies Record<string, ComponentType<never>>;

export type BlockId = keyof typeof BLOCKS;
