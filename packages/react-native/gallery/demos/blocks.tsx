import type { ComponentType } from "react";
import { AcceptInvite } from "@/components/blocks/accept-invite";
import { AccessDenied } from "@/components/blocks/access-denied";
import { AccessRequests } from "@/components/blocks/access-requests";
import { AccountSettings } from "@/components/blocks/account-settings";
import { AccountSwitcher } from "@/components/blocks/account-switcher";
import { AgentOverview } from "@/components/blocks/agent-overview";
import { AgentSetup } from "@/components/blocks/agent-setup";
import { AgentWorkspace } from "@/components/blocks/agent-workspace";
import { AiUsage } from "@/components/blocks/ai-usage";
import { AnalyticsDashboard } from "@/components/blocks/analytics-dashboard";
import { AnswerWithSources } from "@/components/blocks/answer-with-sources";
import { AppShell } from "@/components/blocks/app-shell";
import { AppearanceSettings } from "@/components/blocks/appearance-settings";
import { ApprovalsInbox } from "@/components/blocks/approvals-inbox";
import { ArticleReader } from "@/components/blocks/article-reader";
import { AssistantHome } from "@/components/blocks/assistant-home";
import { AssistantMemory } from "@/components/blocks/assistant-memory";
import { AssistantPanel } from "@/components/blocks/assistant-panel";
import { AudioPage } from "@/components/blocks/audio-page";
import { BillingHistory } from "@/components/blocks/billing-history";
import { BookMeeting } from "@/components/blocks/book-meeting";
import { BulkEdit } from "@/components/blocks/bulk-edit";
import { Cart } from "@/components/blocks/cart";
import { ChartActivity } from "@/components/blocks/chart-activity";
import { ChatApp } from "@/components/blocks/chat-app";
import { Checklist } from "@/components/blocks/checklist";
import { Checkout } from "@/components/blocks/checkout";
import { ChoosePlan } from "@/components/blocks/choose-plan";
import { ConfirmDelete } from "@/components/blocks/confirm-delete";
import { ConnectedApps } from "@/components/blocks/connected-apps";
import { ConversionFunnel } from "@/components/blocks/conversion-funnel";
import { DirectMessages } from "@/components/blocks/direct-messages";
import { EmptyProjects } from "@/components/blocks/empty-projects";
import { Faq } from "@/components/blocks/faq";
import { FeedbackSurvey } from "@/components/blocks/feedback-survey";
import { FileBrowser } from "@/components/blocks/file-browser";
import { GoalsProgress } from "@/components/blocks/goals-progress";
import { HelpCenter } from "@/components/blocks/help-center";
import { ImageStudio } from "@/components/blocks/image-studio";
import { InviteTeam } from "@/components/blocks/invite-team";
import { KanbanBoard } from "@/components/blocks/kanban-board";
import { KnowledgeSources } from "@/components/blocks/knowledge-sources";
import { LimitReached } from "@/components/blocks/limit-reached";
import { ListDetail } from "@/components/blocks/list-detail";
import { LoadError } from "@/components/blocks/load-error";
import { LoadingPage } from "@/components/blocks/loading-page";
import { MailInbox } from "@/components/blocks/mail-inbox";
import { MetricDetail } from "@/components/blocks/metric-detail";
import { NoResults } from "@/components/blocks/no-results";
import { NotFound } from "@/components/blocks/not-found";
import { NoteEditor } from "@/components/blocks/note-editor";
import { NotificationSettings } from "@/components/blocks/notification-settings";
import { NotificationsInbox } from "@/components/blocks/notifications-inbox";
import { Offline } from "@/components/blocks/offline";
import { OrderTracking } from "@/components/blocks/order-tracking";
import { Orders } from "@/components/blocks/orders";
import { PaymentMethods } from "@/components/blocks/payment-methods";
import { PeopleDirectory } from "@/components/blocks/people-directory";
import { PeriodComparison } from "@/components/blocks/period-comparison";
import { PermissionRequest } from "@/components/blocks/permission-request";
import { PhotoGallery } from "@/components/blocks/photo-gallery";
import { PlanUsage } from "@/components/blocks/plan-usage";
import { Pricing } from "@/components/blocks/pricing";
import { PrivacyData } from "@/components/blocks/privacy-data";
import { ProductCatalog } from "@/components/blocks/product-catalog";
import { ProductDetail } from "@/components/blocks/product-detail";
import { ProductReviews } from "@/components/blocks/product-reviews";
import { ProductTour } from "@/components/blocks/product-tour";
import { ProfileSettings } from "@/components/blocks/profile-settings";
import { ProjectHome } from "@/components/blocks/project-home";
import { RecordPanel } from "@/components/blocks/record-panel";
import { ResearchReport } from "@/components/blocks/research-report";
import { ResetPassword } from "@/components/blocks/reset-password";
import { RunTrace } from "@/components/blocks/run-trace";
import { SearchPage } from "@/components/blocks/search-page";
import { SecuritySettings } from "@/components/blocks/security-settings";
import { ServiceStatus } from "@/components/blocks/service-status";
import { SetupSteps } from "@/components/blocks/setup-steps";
import { ShareConversation } from "@/components/blocks/share-conversation";
import { ShareDialog } from "@/components/blocks/share-dialog";
import { SignIn } from "@/components/blocks/sign-in";
import { SignUp } from "@/components/blocks/sign-up";
import { SingleSignOn } from "@/components/blocks/single-sign-on";
import { SocialFeed } from "@/components/blocks/social-feed";
import { StatCards } from "@/components/blocks/stat-cards";
import { TaskDetail } from "@/components/blocks/task-detail";
import { TeamCalendar } from "@/components/blocks/team-calendar";
import { TeamMembers } from "@/components/blocks/team-members";
import { Toasts } from "@/components/blocks/toasts";
import { TwoStep } from "@/components/blocks/two-step";
import { UpdateRequired } from "@/components/blocks/update-required";
import { UserProfile } from "@/components/blocks/user-profile";
import { VerifyEmail } from "@/components/blocks/verify-email";
import { VideoPage } from "@/components/blocks/video-page";
import { VoiceAssistant } from "@/components/blocks/voice-assistant";
import { Welcome } from "@/components/blocks/welcome";
import { WorkspaceSettings } from "@/components/blocks/workspace-settings";
import { WritingAssistant } from "@/components/blocks/writing-assistant";

/** The blocks, by their name in the registry. */
export const blocks: Record<string, ComponentType> = {
  "block-accept-invite": AcceptInvite,
  "block-access-denied": AccessDenied,
  "block-access-requests": AccessRequests,
  "block-account-settings": AccountSettings,
  "block-account-switcher": AccountSwitcher,
  "block-agent-overview": AgentOverview,
  "block-agent-setup": AgentSetup,
  "block-agent-workspace": AgentWorkspace,
  "block-ai-usage": AiUsage,
  "block-analytics-dashboard": AnalyticsDashboard,
  "block-answer-with-sources": AnswerWithSources,
  "block-app-shell": AppShell,
  "block-appearance-settings": AppearanceSettings,
  "block-approvals-inbox": ApprovalsInbox,
  "block-article-reader": ArticleReader,
  "block-assistant-home": AssistantHome,
  "block-assistant-memory": AssistantMemory,
  "block-assistant-panel": AssistantPanel,
  "block-audio-page": AudioPage,
  "block-billing-history": BillingHistory,
  "block-book-meeting": BookMeeting,
  "block-bulk-edit": BulkEdit,
  "block-cart": Cart,
  "block-chart-activity": ChartActivity,
  "block-chat-app": ChatApp,
  "block-checklist": Checklist,
  "block-checkout": Checkout,
  "block-choose-plan": ChoosePlan,
  "block-confirm-delete": ConfirmDelete,
  "block-connected-apps": ConnectedApps,
  "block-conversion-funnel": ConversionFunnel,
  "block-direct-messages": DirectMessages,
  "block-empty-projects": EmptyProjects,
  "block-faq": Faq,
  "block-feedback-survey": FeedbackSurvey,
  "block-file-browser": FileBrowser,
  "block-goals-progress": GoalsProgress,
  "block-help-center": HelpCenter,
  "block-image-studio": ImageStudio,
  "block-invite-team": InviteTeam,
  "block-kanban-board": KanbanBoard,
  "block-knowledge-sources": KnowledgeSources,
  "block-limit-reached": LimitReached,
  "block-list-detail": ListDetail,
  "block-load-error": LoadError,
  "block-loading-page": LoadingPage,
  "block-mail-inbox": MailInbox,
  "block-metric-detail": MetricDetail,
  "block-no-results": NoResults,
  "block-not-found": NotFound,
  "block-note-editor": NoteEditor,
  "block-notification-settings": NotificationSettings,
  "block-notifications-inbox": NotificationsInbox,
  "block-offline": Offline,
  "block-order-tracking": OrderTracking,
  "block-orders": Orders,
  "block-payment-methods": PaymentMethods,
  "block-people-directory": PeopleDirectory,
  "block-period-comparison": PeriodComparison,
  "block-permission-request": PermissionRequest,
  "block-photo-gallery": PhotoGallery,
  "block-plan-usage": PlanUsage,
  "block-pricing": Pricing,
  "block-privacy-data": PrivacyData,
  "block-product-catalog": ProductCatalog,
  "block-product-detail": ProductDetail,
  "block-product-reviews": ProductReviews,
  "block-product-tour": ProductTour,
  "block-profile-settings": ProfileSettings,
  "block-project-home": ProjectHome,
  "block-record-panel": RecordPanel,
  "block-research-report": ResearchReport,
  "block-reset-password": ResetPassword,
  "block-run-trace": RunTrace,
  "block-search-page": SearchPage,
  "block-security-settings": SecuritySettings,
  "block-service-status": ServiceStatus,
  "block-setup-steps": SetupSteps,
  "block-share-conversation": ShareConversation,
  "block-share-dialog": ShareDialog,
  "block-sign-in": SignIn,
  "block-sign-up": SignUp,
  "block-single-sign-on": SingleSignOn,
  "block-social-feed": SocialFeed,
  "block-stat-cards": StatCards,
  "block-task-detail": TaskDetail,
  "block-team-calendar": TeamCalendar,
  "block-team-members": TeamMembers,
  "block-toasts": Toasts,
  "block-two-step": TwoStep,
  "block-update-required": UpdateRequired,
  "block-user-profile": UserProfile,
  "block-verify-email": VerifyEmail,
  "block-video-page": VideoPage,
  "block-voice-assistant": VoiceAssistant,
  "block-welcome": Welcome,
  "block-workspace-settings": WorkspaceSettings,
  "block-writing-assistant": WritingAssistant,
};
