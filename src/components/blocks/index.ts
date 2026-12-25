import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { AboutTeam } from "./about-team";
import { AcceptInvite } from "./accept-invite";
import { AccessDenied } from "./access-denied";
import { AccessRequests } from "./access-requests";
import { AccountSettings } from "./account-settings";
import { AccountSwitcher } from "./account-switcher";
import { AgentOverview } from "./agent-overview";
import { AgentSetup } from "./agent-setup";
import { AgentWorkspace } from "./agent-workspace";
import { AiUsage } from "./ai-usage";
import { AnalyticsDashboard } from "./analytics-dashboard";
import { AnimatedHero } from "./animated-hero";
import { AnswerWithSources } from "./answer-with-sources";
import { ApiKeys } from "./api-keys";
import { AppDownload } from "./app-download";
import { AppShell } from "./app-shell";
import { AppearanceSettings } from "./appearance-settings";
import { ApprovalsInbox } from "./approvals-inbox";
import { ArticleReader } from "./article-reader";
import { AssistantHome } from "./assistant-home";
import { AssistantMemory } from "./assistant-memory";
import { AssistantPanel } from "./assistant-panel";
import { AudioPage } from "./audio-page";
import { AuditLog } from "./audit-log";
import { BentoFeatures } from "./bento-features";
import { BillingHistory } from "./billing-history";
import { BlogList } from "./blog-list";
import { BookMeeting } from "./book-meeting";
import { BulkEdit } from "./bulk-edit";
import { CallToAction } from "./call-to-action";
import { Cart } from "./cart";
import { Changelog } from "./changelog";
import { ChartActivity } from "./chart-activity";
import { ChatApp } from "./chat-app";
import { Checklist } from "./checklist";
import { Checkout } from "./checkout";
import { ChoosePlan } from "./choose-plan";
import { CohortRetention } from "./cohort-retention";
import { CommandPalette } from "./command-palette";
import { ConfirmDelete } from "./confirm-delete";
import { ConnectedApps } from "./connected-apps";
import { Contact } from "./contact";
import { ConversionFunnel } from "./conversion-funnel";
import { CookieConsent } from "./cookie-consent";
import { CsvImport } from "./csv-import";
import { DirectMessages } from "./direct-messages";
import { DocumentReview } from "./document-review";
import { EditableSheet } from "./editable-sheet";
import { EmptyProjects } from "./empty-projects";
import { ExpandableTable } from "./expandable-table";
import { Faq } from "./faq";
import { FeatureGrid } from "./feature-grid";
import { FeedbackSurvey } from "./feedback-survey";
import { FileBrowser } from "./file-browser";
import { GoalsProgress } from "./goals-progress";
import { HelpCenter } from "./help-center";
import { Hero } from "./hero";
import { ImageStudio } from "./image-studio";
import { Integrations } from "./integrations";
import { InviteTeam } from "./invite-team";
import { InvoiceTable } from "./invoice-table";
import { KnowledgeSources } from "./knowledge-sources";
import { LimitReached } from "./limit-reached";
import { ListDetail } from "./list-detail";
import { LoadError } from "./load-error";
import { LoadingPage } from "./loading-page";
import { LogoWall } from "./logo-wall";
import { MailInbox } from "./mail-inbox";
import { MetricDetail } from "./metric-detail";
import { Newsletter } from "./newsletter";
import { NoResults } from "./no-results";
import { NotFound } from "./not-found";
import { NotificationSettings } from "./notification-settings";
import { NotificationsInbox } from "./notifications-inbox";
import { NumbersSection } from "./numbers-section";
import { Offline } from "./offline";
import { OrderTracking } from "./order-tracking";
import { Orders } from "./orders";
import { PaymentMethods } from "./payment-methods";
import { PeopleDirectory } from "./people-directory";
import { PeriodComparison } from "./period-comparison";
import { PermissionRequest } from "./permission-request";
import { PhotoGallery } from "./photo-gallery";
import { PlanComparison } from "./plan-comparison";
import { PlanUsage } from "./plan-usage";
import { Pricing } from "./pricing";
import { PrivacyData } from "./privacy-data";
import { ProductCatalog } from "./product-catalog";
import { ProductDetail } from "./product-detail";
import { ProductReviews } from "./product-reviews";
import { ProductTour } from "./product-tour";
import { ProfileSettings } from "./profile-settings";
import { ProjectHome } from "./project-home";
import { ProjectTimeline } from "./project-timeline";
import { RecordPanel } from "./record-panel";
import { ResearchReport } from "./research-report";
import { ResetPassword } from "./reset-password";
import { RolesPermissions } from "./roles-permissions";
import { RunTrace } from "./run-trace";
import { SavedViews } from "./saved-views";
import { SearchPage } from "./search-page";
import { SecuritySettings } from "./security-settings";
import { ServiceStatus } from "./service-status";
import { SetupSteps } from "./setup-steps";
import { ShareConversation } from "./share-conversation";
import { ShareDialog } from "./share-dialog";
import { SignIn } from "./sign-in";
import { SignUp } from "./sign-up";
import { SingleSignOn } from "./single-sign-on";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SocialFeed } from "./social-feed";
import { StatCards } from "./stat-cards";
import { TaskDetail } from "./task-detail";
import { TeamCalendar } from "./team-calendar";
import { TeamMembers } from "./team-members";
import { Testimonials } from "./testimonials";
import { Toasts } from "./toasts";
import { TwoStep } from "./two-step";
import { UpdateRequired } from "./update-required";
import { UserProfile } from "./user-profile";
import { VerifyEmail } from "./verify-email";
import { VideoPage } from "./video-page";
import { Waitlist } from "./waitlist";
import { Welcome } from "./welcome";
import { WorkspaceSettings } from "./workspace-settings";

// These use a library (Motion, React Flow, Tiptap): every blocks page knows all blocks, so only their own page loads it.
const ColumnChooser = dynamic(() => import("./column-chooser").then((m) => m.ColumnChooser));
const KanbanBoard = dynamic(() => import("./kanban-board").then((m) => m.KanbanBoard));
const NoteEditor = dynamic(() => import("./note-editor").then((m) => m.NoteEditor));
const VoiceAssistant = dynamic(() => import("./voice-assistant").then((m) => m.VoiceAssistant));
const WorkflowBuilder = dynamic(() => import("./workflow-builder").then((m) => m.WorkflowBuilder));
const WritingAssistant = dynamic(() => import("./writing-assistant").then((m) => m.WritingAssistant));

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
  "record-panel": RecordPanel,
  "csv-import": CsvImport,
  "expandable-table": ExpandableTable,
  "roles-permissions": RolesPermissions,
  "access-requests": AccessRequests,
  "payment-methods": PaymentMethods,
  "billing-history": BillingHistory,
  "user-profile": UserProfile,
  "direct-messages": DirectMessages,
  "help-center": HelpCenter,
  "site-header": SiteHeader,
  "site-footer": SiteFooter,
  "call-to-action": CallToAction,
  integrations: Integrations,
  "blog-list": BlogList,
  changelog: Changelog,
  contact: Contact,
  newsletter: Newsletter,
  "about-team": AboutTeam,
  "cookie-consent": CookieConsent,
  "voice-assistant": VoiceAssistant,
  "research-report": ResearchReport,
  "image-studio": ImageStudio,
  "agent-overview": AgentOverview,
  "approvals-inbox": ApprovalsInbox,
  "agent-workspace": AgentWorkspace,
  "run-trace": RunTrace,
  "workflow-builder": WorkflowBuilder,
  "api-keys": ApiKeys,
  "people-directory": PeopleDirectory,
  "writing-assistant": WritingAssistant,
  "agent-setup": AgentSetup,
  "search-page": SearchPage,
  "feedback-survey": FeedbackSurvey,
  "share-dialog": ShareDialog,
  "book-meeting": BookMeeting,
  "product-catalog": ProductCatalog,
  cart: Cart,
  checkout: Checkout,
  "product-reviews": ProductReviews,
  "analytics-dashboard": AnalyticsDashboard,
  "metric-detail": MetricDetail,
  "goals-progress": GoalsProgress,
  "period-comparison": PeriodComparison,
  "conversion-funnel": ConversionFunnel,
  "cohort-retention": CohortRetention,
  "service-status": ServiceStatus,
  "limit-reached": LimitReached,
  "product-tour": ProductTour,
  "ai-usage": AiUsage,
  "saved-views": SavedViews,
  "bulk-edit": BulkEdit,
  "note-editor": NoteEditor,
  "notifications-inbox": NotificationsInbox,
  "mail-inbox": MailInbox,
  "plan-usage": PlanUsage,
  "photo-gallery": PhotoGallery,
  "article-reader": ArticleReader,
  waitlist: Waitlist,
  "column-chooser": ColumnChooser,
  "editable-sheet": EditableSheet,
  "audit-log": AuditLog,
  "kanban-board": KanbanBoard,
  "project-home": ProjectHome,
  "team-calendar": TeamCalendar,
  "file-browser": FileBrowser,
  "task-detail": TaskDetail,
  "project-timeline": ProjectTimeline,
  "document-review": DocumentReview,
  "product-detail": ProductDetail,
  orders: Orders,
  "order-tracking": OrderTracking,
  "social-feed": SocialFeed,
  "audio-page": AudioPage,
  "video-page": VideoPage,
  "numbers-section": NumbersSection,
  "plan-comparison": PlanComparison,
  "logo-wall": LogoWall,
  testimonials: Testimonials,
  "bento-features": BentoFeatures,
  "app-download": AppDownload,
  "animated-hero": AnimatedHero,
} satisfies Record<string, ComponentType<never> | ComponentType>;

export type BlockId = keyof typeof BLOCKS;
