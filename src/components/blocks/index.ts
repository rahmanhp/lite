import type { ComponentType } from "react";
import { AcceptInvite } from "./accept-invite";
import { AccessDenied } from "./access-denied";
import { AccountSettings } from "./account-settings";
import { AccountSwitcher } from "./account-switcher";
import { AnswerWithSources } from "./answer-with-sources";
import { AppShell } from "./app-shell";
import { AppearanceSettings } from "./appearance-settings";
import { AssistantHome } from "./assistant-home";
import { AssistantMemory } from "./assistant-memory";
import { AssistantPanel } from "./assistant-panel";
import { ChartActivity } from "./chart-activity";
import { ChatApp } from "./chat-app";
import { Checklist } from "./checklist";
import { ChoosePlan } from "./choose-plan";
import { CommandPalette } from "./command-palette";
import { ConfirmDelete } from "./confirm-delete";
import { ConnectedApps } from "./connected-apps";
import { EmptyProjects } from "./empty-projects";
import { Faq } from "./faq";
import { FeatureGrid } from "./feature-grid";
import { Hero } from "./hero";
import { InviteTeam } from "./invite-team";
import { InvoiceTable } from "./invoice-table";
import { KnowledgeSources } from "./knowledge-sources";
import { ListDetail } from "./list-detail";
import { LoadError } from "./load-error";
import { LoadingPage } from "./loading-page";
import { NoResults } from "./no-results";
import { NotFound } from "./not-found";
import { NotificationSettings } from "./notification-settings";
import { Offline } from "./offline";
import { PermissionRequest } from "./permission-request";
import { Pricing } from "./pricing";
import { PrivacyData } from "./privacy-data";
import { ProfileSettings } from "./profile-settings";
import { ResetPassword } from "./reset-password";
import { SecuritySettings } from "./security-settings";
import { SetupSteps } from "./setup-steps";
import { ShareConversation } from "./share-conversation";
import { SignIn } from "./sign-in";
import { SignUp } from "./sign-up";
import { SingleSignOn } from "./single-sign-on";
import { StatCards } from "./stat-cards";
import { TeamMembers } from "./team-members";
import { Toasts } from "./toasts";
import { TwoStep } from "./two-step";
import { UpdateRequired } from "./update-required";
import { VerifyEmail } from "./verify-email";
import { Welcome } from "./welcome";
import { WorkspaceSettings } from "./workspace-settings";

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
  "app-shell": AppShell,
  "choose-plan": ChoosePlan,
  "invite-team": InviteTeam,
  faq: Faq,
  "not-found": NotFound,
  "single-sign-on": SingleSignOn,
  "accept-invite": AcceptInvite,
  "verify-email": VerifyEmail,
  "account-switcher": AccountSwitcher,
  "profile-settings": ProfileSettings,
  "notification-settings": NotificationSettings,
  "security-settings": SecuritySettings,
  "appearance-settings": AppearanceSettings,
  "workspace-settings": WorkspaceSettings,
  "connected-apps": ConnectedApps,
  "privacy-data": PrivacyData,
  "no-results": NoResults,
  "load-error": LoadError,
  "access-denied": AccessDenied,
  offline: Offline,
  "update-required": UpdateRequired,
  "loading-page": LoadingPage,
  "permission-request": PermissionRequest,
  "chat-app": ChatApp,
  "assistant-home": AssistantHome,
  "answer-with-sources": AnswerWithSources,
  "assistant-panel": AssistantPanel,
  "share-conversation": ShareConversation,
  "assistant-memory": AssistantMemory,
  "knowledge-sources": KnowledgeSources,
} satisfies Record<string, ComponentType<never>>;

export type BlockId = keyof typeof BLOCKS;
