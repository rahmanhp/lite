using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using LiteDS.Blocks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace BlocksTestApp;

public sealed partial class MainWindow : Window
{
    private static readonly string Pictures = Path.Combine(AppContext.BaseDirectory, "gallery");

    /// <summary>The blocks as they look in a small window or dialog.</summary>
    private static readonly (string Name, Func<UserControl> Create, double Width, double Height)[] Windows =
    [
        ("sign-in", () => new LiteSignInBlock(), 480, 380),
        ("sign-up", () => new LiteSignUpBlock(), 480, 440),
        ("reset-password", () => new LiteResetPasswordBlock(), 480, 280),
        ("two-step", () => new LiteTwoStepBlock { Code = "482" }, 480, 320),
        ("welcome-steps", () => new LiteWelcomeStepsBlock(), 480, 380),
        ("choose-plan", () => new LiteChoosePlanBlock(), 480, 440),
        ("invite-team", () => new LiteInviteTeamBlock(), 480, 380),
        ("checklist", () => new LiteChecklistBlock(), 480, 440),
        ("whats-new", () => new LiteWhatsNewBlock(), 480, 380),
        ("upgrade", () => new LiteUpgradeBlock(), 480, 480),
        ("feedback", () => new LiteFeedbackBlock(), 480, 400),
        ("not-found", () => new LiteNotFoundBlock(), 480, 320),
        ("single-sign-on", () => new LiteSingleSignOnBlock { Email = "ana@example.com", CompanyFor = _ => "Lite Design" }, 480, 440),
        ("accept-invite", () => new LiteAcceptInviteBlock(), 480, 440),
        ("verify-email", () => new LiteVerifyEmailBlock(), 480, 380),
        ("account-switcher", () => new LiteAccountSwitcherBlock(), 340, 360),
        ("access-denied", () => new LiteAccessDeniedBlock(), 480, 480),
        ("access-denied-sent", () => new LiteAccessDeniedBlock { IsSent = true }, 480, 400),
        ("update-required", () => new LiteUpdateRequiredBlock(), 480, 480),
        ("permission-request", () => new LitePermissionRequestBlock { Allowed = ["notifications"] }, 480, 440),
        ("chat-app", () => ChatApp(Chat), 800, 480),
        ("chat-app-new", () => ChatApp([]), 800, 480),
        ("share-conversation", () => new LiteShareConversationBlock(), 480, 620),
        ("assistant-panel-narrow", () => Panel(), 480, 480),
        ("record-panel-narrow", () => new LiteRecordPanelBlock { SelectedId = "kopi" }, 480, 480),
        ("direct-messages-narrow", () => new LiteDirectMessagesBlock { SelectedId = "dina" }, 480, 480),
        ("csv-import", () => new LiteCsvImportBlock(), 560, 480),
        ("csv-import-match", () => new LiteCsvImportBlock(), 560, 480),
        ("csv-import-check", () => new LiteCsvImportBlock(), 560, 480),
        ("voice-assistant", () => new LiteVoiceAssistantBlock(), 480, 480),
        ("voice-assistant-speaking", () => new LiteVoiceAssistantBlock
        {
            State = LiteTalkState.Speaking,
            Said = Talk[..2],
            Time = "0:08",
            Level = 0.6,
        }, 480, 480),
        ("voice-assistant-ended", () => new LiteVoiceAssistantBlock { State = LiteTalkState.Ended, Said = Talk, Time = "0:19" }, 480, 480),
        ("image-studio-narrow", () => Studio(), 480, 900),
        ("agent-workspace", () => new LiteAgentWorkspaceBlock(), 960, 600),
        ("agent-workspace-narrow", () => new LiteAgentWorkspaceBlock(), 480, 560),
        ("workflow-builder", () => new LiteWorkflowBuilderBlock { SelectedId = "sort", TestStep = 2 }, 800, 560),
        ("workflow-builder-narrow", () => new LiteWorkflowBuilderBlock { SelectedId = "form" }, 480, 720),
        ("share-dialog", () => new LiteShareDialogBlock(), 480, 560),
        ("book-meeting-narrow", () => Meeting(), 480, 900),
        ("cart-narrow", () => new LiteCartBlock(), 480, 760),
        ("cart-empty", () => new LiteCartBlock { Items = [] }, 480, 400),
        ("checkout-narrow", () => new LiteCheckoutBlock(), 480, 1360),
        ("checkout-paid", () => new LiteCheckoutBlock { PaidEmail = "ana@example.com" }, 480, 400),
        ("feedback-survey", () => new LiteFeedbackSurveyBlock { Score = 4 }, 480, 440),
        ("feedback-survey-reasons", () => new LiteFeedbackSurveyBlock { Score = 4, Step = 2 }, 480, 440),
        ("feedback-survey-thanks", () => new LiteFeedbackSurveyBlock { Score = 4, Step = 4 }, 480, 440),
        ("kanban-board", () => new LiteKanbanBoardBlock(), 960, 520),
        ("project-home", () => new LiteProjectHomeBlock(), 960, 640),
        ("project-home-narrow", () => new LiteProjectHomeBlock(), 480, 1000),
        ("team-calendar", () => new LiteTeamCalendarBlock { Today = new DateTime(2026, 12, 16) }, 960, 760),
        ("file-browser", () => new LiteFileBrowserBlock(), 800, 600),
        ("task-detail", () => new LiteTaskDetailBlock(), 800, 760),
        ("task-detail-narrow", () => new LiteTaskDetailBlock(), 480, 1200),
        ("product-detail", () => new LiteProductDetailBlock(), 800, 760),
        ("product-detail-narrow", () => new LiteProductDetailBlock { IsSaved = true, IsAdded = true }, 480, 1120),
        ("orders", () => new LiteOrdersBlock(), 720, 640),
        ("order-tracking", () => new LiteOrderTrackingBlock(), 800, 560),
        ("order-tracking-narrow", () => new LiteOrderTrackingBlock(), 480, 860),
        ("social-feed", () => new LiteSocialFeedBlock(), 608, 860),
        ("audio-page", () => new LiteAudioPageBlock(), 688, 640),
        ("video-page", () => new LiteVideoPageBlock(), 1000, 1000),
        ("video-page-narrow", () => new LiteVideoPageBlock(), 480, 1200),
        ("editable-sheet", () => new LiteEditableSheetBlock(), 720, 480),
        ("project-timeline", () => new LiteProjectTimelineBlock { Today = new DateTime(2027, 1, 13) }, 960, 520),
        ("document-review", () => new LiteDocumentReviewBlock(), 960, 640),
        ("document-review-narrow", () => new LiteDocumentReviewBlock(), 480, 900),
        ("analytics-dashboard", () => new LiteAnalyticsDashboardBlock(), 960, 900),
        ("analytics-dashboard-narrow", () => new LiteAnalyticsDashboardBlock { SelectedPeriod = 0 }, 480, 1360),
        ("metric-detail", () => new LiteMetricDetailBlock(), 928, 840),
        ("metric-detail-narrow", () => new LiteMetricDetailBlock(), 480, 1100),
        ("goals-progress", () => new LiteGoalsProgressBlock(), 960, 960),
        ("goals-progress-narrow", () => new LiteGoalsProgressBlock(), 480, 1240),
        ("period-comparison", () => new LitePeriodComparisonBlock(), 800, 840),
        ("conversion-funnel", () => new LiteConversionFunnelBlock(), 960, 640),
        ("conversion-funnel-narrow", () => new LiteConversionFunnelBlock(), 480, 1080),
        ("ai-usage", () => new LiteAiUsageBlock(), 800, 1040),
        ("cohort-retention", () => new LiteCohortRetentionBlock(), 1000, 600),
        ("cohort-retention-narrow", () => new LiteCohortRetentionBlock(), 480, 900),
        ("limit-reached", () => new LiteLimitReachedBlock(), 768, 520),
        ("limit-reached-narrow", () => new LiteLimitReachedBlock(), 480, 680),
        ("product-tour", () => new LiteProductTourBlock(), 640, 560),
        ("saved-views", () => new LiteSavedViewsBlock { Chosen = "all" }, 800, 480),
        ("bulk-edit", () => new LiteBulkEditBlock { Selected = ["copy", "logos"] }, 640, 520),
        ("note-editor", () => new LiteNoteEditorBlock { OpenId = "kickoff" }, 960, 560),
        ("note-editor-narrow", () => new LiteNoteEditorBlock { OpenId = "kickoff" }, 480, 560),
        ("notifications-inbox", () => new LiteNotificationsInboxBlock { OpenId = "invite" }, 880, 520),
        ("notifications-inbox-narrow", () => new LiteNotificationsInboxBlock(), 480, 520),
        ("mail-inbox", () => new LiteMailInboxBlock { OpenId = "press" }, 960, 520),
        ("mail-inbox-narrow", () => new LiteMailInboxBlock { OpenId = "venue" }, 480, 520),
        ("plan-usage", () => new LitePlanUsageBlock(), 720, 840),
        ("photo-gallery", () => new LitePhotoGalleryBlock(), 960, 720),
        ("photo-gallery-narrow", () => new LitePhotoGalleryBlock(), 480, 720),
        ("article-reader", () => new LiteArticleReaderBlock { IsSaved = true }, 720, 760),
        ("service-status", () => new LiteServiceStatusBlock(), 720, 960),
    ];

    /// <summary>The blocks that are a page of an app, with the place they are in.</summary>
    private static readonly (string Name, Func<UserControl> Create, string Place, string[] Path)[] Pages =
    [
        ("stats-overview", () => new LiteStatsOverviewBlock(), "home", []),
        ("recent-activity", () => new LiteRecentActivityBlock(), "home", []),
        ("account-settings", () => new LiteAccountSettingsBlock(), "home", ["Settings", "Account"]),
        ("filtered-list", () => new LiteFilteredListBlock(), "notes", []),
        ("team-members", () => new LiteTeamMembersBlock(), "home", ["Settings", "Members"]),
        ("empty-state", () => new LiteEmptyStateBlock(), "notes", []),
        ("help", () => new LiteHelpBlock(), "home", []),
        ("confirm-delete", () => new LiteConfirmDeleteBlock(), "home", []),
        ("profile-settings", () => new LiteProfileSettingsBlock(), "home", ["Settings", "Account"]),
        ("notification-settings", () => new LiteNotificationSettingsBlock { QuietHours = new() { IsOn = true } }, "home", ["Settings", "App"]),
        ("security-settings", () => new LiteSecuritySettingsBlock(), "home", ["Settings", "Account"]),
        ("appearance-settings", () => new LiteAppearanceSettingsBlock(), "home", ["Settings", "App"]),
        ("workspace-settings", () => new LiteWorkspaceSettingsBlock(), "home", ["Settings", "Lite Design"]),
        ("connected-apps", () => new LiteConnectedAppsBlock(), "home", ["Settings", "App"]),
        ("privacy-data", () => new LitePrivacyDataBlock { ShowsTips = true }, "home", ["Settings", "Account"]),
        ("no-results", () => new LiteNoResultsBlock
        {
            Query = "wbsite",
            Filters = ["Active", "Due this week"],
            Matches = ["Website redesign", "Website copy"],
        }, "notes", []),
        ("load-error", () => new LiteLoadErrorBlock { HasFailedAgain = true, ShowsDetails = true }, "notes", []),
        ("load-error-retrying", () => new LiteLoadErrorBlock { IsRetrying = true }, "notes", []),
        ("offline", () => new LiteOfflineBlock(), "notes", []),
        ("offline-syncing", () => new LiteOfflineBlock { Connection = LiteConnection.Syncing }, "notes", []),
        ("offline-online", () => new LiteOfflineBlock { Connection = LiteConnection.Online }, "notes", []),
        ("loading-page", () => new LiteLoadingPageBlock(), "home", []),
        ("assistant-home", () => new LiteAssistantHomeBlock { CanAdd = true }, "home", []),
        ("answer-with-sources", () => new LiteAnswerWithSourcesBlock(), "home", []),
        ("assistant-memory", () => new LiteAssistantMemoryBlock(), "home", ["Settings", "Assistant"]),
        ("knowledge-sources", () => new LiteKnowledgeSourcesBlock(), "home", ["Settings", "Assistant"]),
        ("record-panel", () => new LiteRecordPanelBlock { SelectedId = "kopi" }, "home", ["Customers"]),
        ("access-requests", () => new LiteAccessRequestsBlock(), "home", []),
        ("payment-methods", () => new LitePaymentMethodsBlock(), "home", ["Settings", "Billing"]),
        ("billing-history", () => new LiteBillingHistoryBlock(), "home", ["Settings", "Billing"]),
        ("user-profile", () => new LiteUserProfileBlock(), "home", []),
        ("direct-messages", () => new LiteDirectMessagesBlock { SelectedId = "dina" }, "home", []),
        ("help-center", () => new LiteHelpCenterBlock(), "home", []),
        ("expandable-table", () => new LiteExpandableTableBlock { Open = ["LT-2041"] }, "home", []),
        ("roles-permissions", () => new LiteRolesPermissionsBlock(), "home", ["Settings", "Members"]),
        ("research-plan", () => new LiteResearchReportBlock(), "home", []),
        ("research-work", () => new LiteResearchReportBlock { Stage = LiteResearchStage.Work, Step = 1 }, "home", []),
        ("research-report", () => new LiteResearchReportBlock { Stage = LiteResearchStage.Report }, "home", []),
        ("image-studio", () => Studio(), "home", []),
        ("agent-overview", () => new LiteAgentOverviewBlock(), "home", []),
        ("approvals-inbox", () => new LiteApprovalsInboxBlock(), "home", []),
        ("run-trace", () => new LiteRunTraceBlock(), "home", ["Runs"]),
        ("writing-assistant", () => new LiteWritingAssistantBlock { Suggestion = Shorter }, "home", []),
        ("agent-setup", () => new LiteAgentSetupBlock(), "home", ["Agents"]),
        ("people-directory", () => new LitePeopleDirectoryBlock(), "home", []),
        ("api-keys", () => new LiteApiKeysBlock { NewKey = new("Website", "example-key-4kQd") }, "home", ["Settings", "Developer"]),
        ("book-meeting", () => Meeting(), "home", []),
        ("book-meeting-details", () => Meeting("10:00"), "home", []),
        ("product-catalog", () => new LiteProductCatalogBlock { Cart = new Dictionary<string, int> { ["mug"] = 2 } }, "home", []),
        ("cart", () => new LiteCartBlock { Discount = 0.1 }, "home", []),
        ("checkout", () => new LiteCheckoutBlock(), "home", []),
        ("product-reviews", () => new LiteProductReviewsBlock(), "home", []),
        ("search-page", () => new LiteSearchPageBlock { Query = "launch" }, "home", []),
        ("search-page-none", () => new LiteSearchPageBlock { Query = "wbsite" }, "home", []),
        ("column-chooser", () => new LiteColumnChooserBlock(), "home", []),
        ("audit-log", () => new LiteAuditLogBlock(), "home", ["Settings", "Workspace"]),
        ("app-shell", () => new LiteFilteredListBlock(), "favorites", ["Favorites", "Customers"]),
    ];

    private static LiteChatTurn[] Chat =>
    [
        new("Plan a launch week for the team plan.", isFromUser: true),
        new("Start on Monday with one picture and one line. On Wednesday show how a team uses it, and on Friday answer questions."),
        new("Make Monday shorter.", isFromUser: true),
        new() { IsWriting = true },
    ];

    private static readonly LiteTranscriptSegment[] Talk =
    [
        new("Ana", 0, 3.5, "What is left before we can launch on Tuesday?"),
        new("Assistant", 5, 10, "Two things: the final pictures, and a yes from Bima on the price."),
        new("Ana", 11, 13.5, "Remind Bima this afternoon, please."),
        new("Assistant", 15, 18.5, "Done. Bima gets a reminder at three."),
    ];

    private static LiteWritingSuggestion Shorter =>
        new("Make it shorter", "<p>Our studio is open on <strong>16 January</strong>, 10:00 to 16:00. Come and take a print home.</p>");

    /// <summary>The same days in every picture.</summary>
    private static LiteBookMeetingBlock Meeting(string? time = null) => new() { Today = new DateOnly(2027, 1, 4), Time = time };

    /// <summary>Two pictures are there, one is being made and one could not be made.</summary>
    private static LiteImageStudioBlock Studio() => new()
    {
        Images =
        [
            new("1", "Quiet hills at noon", Hills(210)),
            new("2", "Quiet hills at sunset", Hills(120)),
            new("3", "Quiet hills in fog", Status: LiteImageStatus.Creating, Progress: 0.4),
            new("4", "Quiet hills at night", Status: LiteImageStatus.Error),
        ],
        SelectedId = "2",
    };

    /// <summary>A small picture of hills under a sky.</summary>
    private static WriteableBitmap Hills(byte red)
    {
        const int Size = 120;
        var bitmap = new WriteableBitmap(Size, Size);
        byte[] pixels = new byte[Size * Size * 4];
        for (int i = 0; i < Size * Size; i++)
        {
            int x = i % Size, y = i / Size;
            bool isHill = y > 70 + 14 * Math.Sin(x / 18.0);
            byte[] color = isHill ? [120, 140, 60, 255] : [230, 205, red, 255];
            color.CopyTo(pixels, i * 4);
        }
        using var stream = bitmap.PixelBuffer.AsStream();
        stream.Write(pixels);
        return bitmap;
    }

    private static LiteChatAppBlock ChatApp(LiteChatTurn[] messages) => new()
    {
        Conversations =
        [
            new("launch", "Launch week plan", DateTimeOffset.Now),
            new("names", "Names for the new plan", DateTimeOffset.Now.AddDays(-1)),
            new("survey", "Survey questions", DateTimeOffset.Now.AddDays(-4)),
        ],
        SelectedId = messages.Length > 0 ? "launch" : null,
        Messages = messages,
        IsWriting = messages.Length > 0,
    };

    private static LiteAssistantPanelBlock Panel() => new()
    {
        Page = new LiteStatsOverviewBlock(),
        IsOpen = true,
        Messages = [new("What needs attention?", isFromUser: true), new("Active users went down this week. The other numbers went up.")],
    };

    public MainWindow()
    {
        InitializeComponent();
        Root.Loaded += async (_, _) =>
        {
            try
            {
                App.Finish(await Run());
            }
            catch (Exception e)
            {
                App.Finish(e.ToString());
            }
        };
    }

    private async Task<string?> Run()
    {
        Directory.CreateDirectory(Pictures);
        var problems = new List<string>();
        foreach (var theme in new[] { ElementTheme.Light, ElementTheme.Dark })
        {
            string suffix = theme.ToString().ToLowerInvariant();
            foreach (var (name, create, width, height) in Windows)
            {
                var window = await Show(create(), theme, width, height);
                if (name is "csv-import-match" or "csv-import-check") await Press(Button(window, "Try an example file"));
                if (name is "csv-import-check") await Press(Button(window, "Continue"));
                await Save(window, $"windows-block-{name}-{suffix}");
                problems.AddRange(MissingChoices(window).Select(missing => $"{name} {suffix}: {missing}"));
            }
            foreach (var (name, create, place, path) in Pages)
            {
                var block = create();
                var shell = new LiteAppShellBlock { SelectedId = place, Path = path, Page = block };
                await Save(await Show(shell, theme, 800, 480), $"windows-block-{name}-{suffix}");
                problems.AddRange(MissingChoices(shell).Select(missing => $"{name} {suffix}: {missing}"));
                if (block is LiteConfirmDeleteBlock delete) await SaveDialog(delete, suffix);
            }
            await Save(await Show(Panel(), theme, 1000, 520), $"windows-block-assistant-panel-{suffix}");
            // Narrow, the pane of the app folds.
            var narrow = new LiteAppShellBlock { Page = new LiteStatsOverviewBlock() };
            await Save(await Show(narrow, theme, 480, 480), $"windows-block-app-shell-narrow-{suffix}");
        }
        await Check(problems);
        return problems.Count == 0 ? null : string.Join(Environment.NewLine, problems);
    }

    private async Task<FrameworkElement> Show(UserControl block, ElementTheme theme, double width, double height)
    {
        var window = new Grid
        {
            Width = width,
            Height = height,
            HorizontalAlignment = HorizontalAlignment.Left,
            VerticalAlignment = VerticalAlignment.Top,
            RequestedTheme = theme,
            RowDefinitions = { new() { Height = GridLength.Auto }, new() },
            Children = { new TitleBar { Title = "Lite" }, block },
        };
        Grid.SetRow(block, 1);
        Root.Content = window;
        await Task.Delay(900); // entrance animations
        return window;
    }

    private static async Task SaveDialog(LiteConfirmDeleteBlock block, string suffix)
    {
        var asked = block.AskAsync(block.Words.Projects[0]);
        await Task.Delay(700);
        var dialog = Dialog(block);
        await Save(dialog, $"windows-block-confirm-delete-dialog-{suffix}");
        dialog.Hide();
        await asked;
    }

    private static ContentDialog Dialog(UIElement anywhere) =>
        VisualTreeHelper.GetOpenPopupsForXamlRoot(anywhere.XamlRoot).Select(popup => popup.Child).OfType<ContentDialog>().First();

    /// <summary>Uses the blocks as a person would and checks what they tell the app.</summary>
    private async Task Check(List<string> problems)
    {
        void Expect(bool holds, string what)
        {
            if (!holds) problems.Add(what);
        }

        var signIn = new LiteSignInBlock { Words = new() { Heading = "Sign in to Contoso" } };
        LiteSignInEventArgs? account = null;
        signIn.SignInClick += (_, e) => account = e;
        await Show(signIn, ElementTheme.Light, 480, 380);
        Expect(Find<TextBlock>(signIn).Any(text => text.Text == "Sign in to Contoso"), "Sign in does not show its own words");
        var button = Button(signIn, "Sign in");
        Expect(!button.IsEnabled, "Sign in works without an email and a password");
        signIn.Email = " ana@example.com ";
        Find<PasswordBox>(signIn).First().Password = "secret";
        await Task.Delay(100);
        Expect(button.IsEnabled, "Sign in stays off with an email and a password");
        await Press(button);
        Expect(account is { Email: "ana@example.com", Password: "secret", KeepSignedIn: true }, "Sign in sends the wrong account");

        var code = new LiteTwoStepBlock { ResendAfter = 1 };
        string? entered = null;
        code.VerifyClick += (_, text) => entered = text;
        await Show(code, ElementTheme.Light, 480, 320);
        code.Code = "4827";
        await Task.Delay(100);
        Expect(!Button(code, "Verify").IsEnabled, "Two-step code takes 4 digits");
        code.Code = "482731";
        await Task.Delay(100);
        await Press(Button(code, "Verify"));
        Expect(entered == "482731", $"Two-step code sends {entered}");
        await Task.Delay(1200);
        Expect(Find<HyperlinkButton>(code).First().IsEnabled, "The code cannot be sent again after the wait");

        var list = new LiteFilteredListBlock();
        await Show(list, ElementTheme.Light, 480, 480);
        list.Query = "san";
        await Task.Delay(300);
        Expect(Find<TextBlock>(list).Any(text => text.Text == "1 customer"), "The search does not count 1 customer");

        var shell = new LiteAppShellBlock { SelectedId = "notes" };
        await Show(shell, ElementTheme.Light, 800, 480);
        var navigation = Find<NavigationView>(shell).First();
        Expect(navigation.SelectedItem is LiteDestination { Id: "notes" }, "The app shell does not open the place it is given");
        navigation.SelectedItem = shell.Words.Destinations[2];
        await Task.Delay(300);
        Expect(shell.SelectedId == "favorites", $"The app shell opened {shell.SelectedId}");

        var delete = new LiteConfirmDeleteBlock();
        string? deleted = null;
        delete.Deleted += (_, id) => deleted = id;
        await Show(delete, ElementTheme.Light, 480, 480);
        var asked = delete.AskAsync(delete.Words.Projects[1]);
        await Task.Delay(700);
        Dialog(delete).Hide();
        await asked;
        Expect(deleted is null, "Delete runs when the dialog is closed");
        asked = delete.AskAsync(delete.Words.Projects[1]);
        await Task.Delay(700);
        await Press(Button(Dialog(delete), "Delete"));
        await asked;
        Expect(deleted == "app", $"Delete sends {deleted}");

        await CheckForms(Expect);
        await CheckChats(Expect);
        await CheckRecords(Expect);
        await CheckImport(Expect);
        await CheckAgents(Expect);
        await CheckWorkflow(Expect);
        await CheckInputs(Expect);
        await CheckShop(Expect);
        await CheckWork(Expect);
        await CheckMedia(Expect);
        await CheckCharts(Expect);
        await CheckNavigation(Expect);
    }

    private async Task CheckForms(Action<bool, string> expect)
    {
        var company = new LiteSingleSignOnBlock { CompanyFor = domain => domain == "example.com" ? "Contoso" : null };
        string? email = null;
        company.ContinueClick += (_, text) => email = text;
        await Show(company, ElementTheme.Light, 480, 440);
        company.Email = "ana@example";
        await Task.Delay(100);
        expect(!Button(company, "Continue").IsEnabled, "Single sign-on takes an email without a domain");
        company.Email = " ana@example.com ";
        await Task.Delay(100);
        expect(Find<TextBlock>(company).Any(text => text.Text == "You will continue at Contoso."), "Single sign-on does not name the company");
        await Press(Button(company, "Continue"));
        expect(email == "ana@example.com", $"Single sign-on sends {email}");

        var verify = new LiteVerifyEmailBlock { ResendAfter = 1 };
        await Show(verify, ElementTheme.Light, 480, 380);
        var resend = Button(verify, "Send it again");
        await Press(resend);
        expect(!resend.IsEnabled, "The link can be sent twice at once");
        await Task.Delay(1500);
        expect(resend.IsEnabled, "The link cannot be sent again after the wait");

        var profile = new LiteProfileSettingsBlock();
        await Show(profile, ElementTheme.Light, 600, 560);
        expect(!IsShown(profile, "Save"), "The profile offers to save without a change");
        Find<TextBox>(profile).First().Text = "Ana P.";
        await Task.Delay(200);
        expect(IsShown(profile, "Save"), "The profile does not offer to save a change");
        await Press(Button(profile, "Save"));
        expect(profile.Profile.Name == "Ana P.", $"The profile saves {profile.Profile.Name}");
        expect(!IsShown(profile, "Save"), "The profile offers to save after it is saved");

        var memory = new LiteAssistantMemoryBlock();
        await Show(memory, ElementTheme.Light, 600, 560);
        var first = memory.Memories[0];
        await Press(Find<Button>(memory).First());
        expect(memory.Memories.Count == 2, "A memory is not removed");
        await Press(Button(memory, "Undo"));
        expect(memory.Memories.Count == 3 && memory.Memories[0] == first, "Undo does not bring the memory back");

        var search = new LiteNoResultsBlock { Query = "wbsite", Filters = ["Active", "Due this week"] };
        await Show(search, ElementTheme.Light, 600, 480);
        expect(Find<TextBlock>(search).Any(text => text.Text == "No results for “wbsite”"), "No results does not say what was searched");
        await Press(Button(search, "Clear filters"));
        expect(search.Filters.Count == 0, "The filters are not cleared");

        var data = new LitePrivacyDataBlock();
        bool closed = false;
        data.Deleted += (_, _) => closed = true;
        await Show(data, ElementTheme.Light, 600, 560);
        var asked = data.AskAsync();
        await Task.Delay(700);
        expect(!closed, "The account closes before the answer");
        await Press(Button(Dialog(data), "Delete"));
        await asked;
        expect(closed, "The account does not close after Delete");
    }

    private async Task CheckChats(Action<bool, string> expect)
    {
        var chat = ChatApp([]);
        LiteChatSendEventArgs? sent = null;
        chat.SendClick += (_, e) => sent = e;
        await Show(chat, ElementTheme.Light, 800, 480);
        await Press(Button(chat, "Plan a launch week"));
        expect(sent is { Text: "Plan a launch week", ModelId: "fast" }, "A suggestion is not sent with the first model");
        var reply = new LiteChatTurn { IsWriting = true };
        chat.Messages = [new("Plan a launch week", isFromUser: true), reply];
        await Task.Delay(300);
        reply.Text = "Start on Monday.";
        await Task.Delay(300);
        expect(Find<LiteMessage>(chat).Any(message => message.Text == "Start on Monday." && message.Visibility == Visibility.Visible),
            "A reply does not grow in the chat");

        var panel = Panel();
        await Show(panel, ElementTheme.Light, 1000, 480);
        await Press(Find<Button>(panel).First(button => AutomationProperties.GetName(button) == "Close assistant"));
        await Task.Delay(500);
        expect(!panel.IsOpen, "The assistant does not close");
    }

    private async Task CheckRecords(Action<bool, string> expect)
    {
        var records = new LiteRecordPanelBlock { SelectedId = "biru" };
        string? written = null;
        records.MessageClick += (_, id) => written = id;
        await Show(records, ElementTheme.Light, 800, 480);
        await Press(Find<Button>(records).First(button => AutomationProperties.GetName(button) == "Next customer"));
        expect(records.SelectedId == "kopi", $"The next record is {records.SelectedId}");
        await Press(Button(records, "Send message"));
        expect(written == "kopi", $"The message goes to {written}");

        var requests = new LiteAccessRequestsBlock();
        LiteAccessRequest? approved = null;
        requests.ApproveClick += (_, request) => approved = request;
        await Show(requests, ElementTheme.Light, 800, 600);
        await Press(Button(requests, "Approve"));
        expect(approved is { Id: "dina", Role: "Can view", IsApproved: true }, "The first request is not approved");
        expect(Find<TextBlock>(requests).Any(text => text.Text == "2 waiting for you"), "The requests that wait are not counted again");
        await Press(Button(requests, "Undo"));
        expect(requests.Requests[0].IsWaiting, "Undo does not take the answer back");

        var history = new LiteBillingHistoryBlock();
        await Show(history, ElementTheme.Light, 800, 480);
        int shown = Find<TextBlock>(history).Count(text => text.Text.EndsWith(" 2026") && IsVisible(text));
        expect(shown == 3, $"2026 has {shown} invoices");

        var messages = new LiteDirectMessagesBlock { SelectedId = "dina" };
        LiteDirectSendEventArgs? sent = null;
        messages.SendClick += (_, e) =>
        {
            sent = e;
            messages.Chats[0].Messages.Add(new(e.Text, "9:15", isMine: true));
        };
        await Show(messages, ElementTheme.Light, 800, 480);
        expect(!messages.Chats[0].IsUnread, "An open chat stays unread");
        Find<TextBox>(messages).First().Text = " On it. ";
        await Task.Delay(100);
        await Press(Button(messages, "Send"));
        expect(sent is { ChatId: "dina", Text: "On it." }, "The message is not sent to the open chat");
        expect(messages.Chats[0].Latest == "On it.", "The list does not follow the last message");

        var help = new LiteHelpCenterBlock();
        await Show(help, ElementTheme.Light, 800, 600);
        help.Query = "plan";
        await Task.Delay(300);
        expect(Find<TextBlock>(help).Any(text => text.Text == "1 for “plan”"), "The help center does not count what it finds");

        var roles = new LiteRolesPermissionsBlock();
        await Show(roles, ElementTheme.Light, 800, 600);
        var box = Find<CheckBox>(roles).First(item => AutomationProperties.GetName(item) == "Viewer: Edit projects");
        new CheckBoxAutomationPeer(box).Toggle();
        await Task.Delay(200);
        expect(IsShown(roles, "Save changes"), "The roles do not offer to save a change");
        await Press(Button(roles, "Save changes"));
        expect(roles.Permissions[1].Roles.Contains("Viewer"), "The new permission is not saved");
        expect(!IsShown(roles, "Save changes"), "The roles offer to save after they are saved");
    }

    private async Task CheckImport(Action<bool, string> expect)
    {
        var import = new LiteCsvImportBlock();
        IReadOnlyList<LiteImportedPerson> people = [];
        import.ImportClick += (_, ready) => people = ready;
        await Show(import, ElementTheme.Light, 560, 480);
        import.Read("empty.csv", "Name,Email\n");
        await Task.Delay(100);
        expect(Find<TextBlock>(import).Any(text => text.Text == import.Words.Empty && IsVisible(text)), "An empty file has no message");
        import.Read("people.csv", "Full name,E-mail,City\r\n\"Putri, Ana\",ana@example.com,Jakarta\r\nBima,bima.example.com,Bandung\r\n");
        await Task.Delay(300);
        await Press(Button(import, "Continue"));
        expect(Find<TextBlock>(import).Any(text => text.Text == "1 person is ready"), "The import does not count who is ready");
        await Press(Button(import, "Import 1"));
        expect(people is [{ Name: "Putri, Ana", Email: "ana@example.com", Role: "" }], "The import sends the wrong people");
    }

    private async Task CheckAgents(Action<bool, string> expect)
    {
        var voice = new LiteVoiceAssistantBlock();
        voice.StartClick += (_, _) => voice.State = LiteTalkState.Listening;
        voice.EndClick += (_, _) => voice.State = LiteTalkState.Ended;
        await Show(voice, ElementTheme.Light, 480, 480);
        await Press(Button(voice, "Start talking"));
        expect(IsShown(voice, "End"), "The talk cannot be ended");
        await Press(Button(voice, "End"));
        expect(IsShown(voice, "Start again"), "The talk cannot be started again");

        var research = new LiteResearchReportBlock();
        research.StartClick += (_, _) => research.Stage = LiteResearchStage.Work;
        await Show(research, ElementTheme.Light, 800, 600);
        await Press(Button(research, "Start"));
        expect(IsShown(research, "Stop"), "The research does not start");
        expect(Find<LiteTaskList>(research).First().Tasks[0].Status == LiteWorkStatus.Running, "The first step does not run");

        var studio = Studio();
        LiteImageRequestEventArgs? asked = null;
        studio.CreateClick += (_, e) => asked = e;
        await Show(studio, ElementTheme.Light, 800, 600);
        await Press(Button(studio, "Create 4 pictures"));
        expect(asked is { Shape.Name: "Square", Style: "Flat" }, "The studio asks for the wrong pictures");
        studio.IsCreating = true;
        expect(IsShown(studio, "Stop") && !IsShown(studio, "Download"), "The studio does not show that it works");
        studio.Prompt = " ";
        studio.IsCreating = false;
        await Task.Delay(200);
        expect(!Button(studio, "Create 4 pictures").IsEnabled, "The studio makes pictures of nothing");

        var agents = new LiteAgentOverviewBlock();
        string? stopped = null;
        agents.StopClick += (_, id) => stopped = id;
        await Show(agents, ElementTheme.Light, 800, 600);
        await Press(Button(agents, "Stop"));
        expect(stopped == "inbox", $"Stop goes to {stopped}");
        var filter = Find<SelectorBar>(agents).First();
        filter.SelectedItem = filter.Items[2];
        await Task.Delay(300);
        expect(Find<LiteAgentCard>(agents).Select(card => card.AgentName).SequenceEqual(new[] { "Researcher" }), "The filter shows the wrong agents");

        var inbox = new LiteApprovalsInboxBlock();
        LiteApprovalRequest? answered = null;
        inbox.AnswerClick += (_, request) => answered = request;
        await Show(inbox, ElementTheme.Light, 800, 900);
        await Press(Button(Find<LiteApproval>(inbox).First(), LiteChatLabels.Current.DoNotAllow));
        expect(answered is { Id: "email", Answer: LiteApprovalAnswer.Denied }, "The answer goes to the wrong request");
        var views = Find<SelectorBar>(inbox).First();
        expect(views.Items[0].Text == "Waiting (2)" && views.Items[1].Text == "Answered (1)", "The requests are not counted again");
        views.SelectedItem = views.Items[1];
        await Task.Delay(300);
        expect(Find<LiteApproval>(inbox).First().Result == inbox.Words.Denied, "The answer does not say what was chosen");

        var workspace = new LiteAgentWorkspaceBlock();
        bool? isAllowed = null;
        workspace.PublishClick += (_, allowed) => isAllowed = allowed;
        await Show(workspace, ElementTheme.Light, 960, 600);
        expect(Find<LiteTaskList>(workspace).Any(), "The workspace has no tasks");
        await Press(Button(Find<LiteApproval>(workspace).First(), LiteChatLabels.Current.DoNotAllow));
        expect(isAllowed == false, "No is not sent for the page");

        var trace = new LiteRunTraceBlock();
        await Show(trace, ElementTheme.Light, 800, 600);
        expect(Find<LiteRunTimeline>(trace).First().Spans.Count == 7, "The first agent does not show every step");
        trace.SelectedId = "chart";
        expect(Find<LiteRunTimeline>(trace).First().Spans.Count == 2, "An agent shows the steps of another one");
    }

    private async Task CheckWorkflow(Action<bool, string> expect)
    {
        var workflow = new LiteWorkflowBuilderBlock { SelectedId = "sort" };
        await Show(workflow, ElementTheme.Light, 800, 600);
        var name = Find<TextBox>(workflow).First();
        expect(name.Text == "Sort it", $"The open step is {name.Text}");
        name.Text = "Sort requests";
        await Task.Delay(200);
        expect(workflow.Steps[1].Title == "Sort requests", "The new name is not kept");
        await Press(Button(workflow, "Remove step"));
        expect(workflow.Steps.Count == 3 && workflow.SelectedId == "form", "Removing a step does not go to the one before");
        expect(!IsShown(workflow, "Remove step"), "The start can be removed");
        workflow.TestStep = 3;
        expect(Find<TextBlock>(workflow).Any(text => text.Text == "The test went through"), "The end of a test is not told");
    }

    private async Task CheckInputs(Action<bool, string> expect)
    {
        var writing = new LiteWritingAssistantBlock();
        LiteWritingHelp? wanted = null;
        writing.HelpClick += (_, help) => wanted = help;
        await Show(writing, ElementTheme.Light, 800, 600);
        string before = writing.Html;
        expect(before.Contains("<strong>16 January</strong>"), $"The text loses its bold words: {before}");
        await Press(Button(writing, writing.Words.Helps[0].Name));
        expect(wanted == writing.Words.Helps[0], "The wrong help is asked for");
        writing.Suggestion = Shorter;
        await Task.Delay(200);
        await Press(Button(writing, writing.Words.Use));
        expect(writing.Html == Shorter.Html && writing.Suggestion is null, $"The suggestion is not used: {writing.Html}");
        await Press(Button(writing, writing.Words.Undo));
        expect(writing.Html == before, "Undo does not bring the text back");

        var agent = new LiteAgentSetupBlock();
        LiteAgentDraftEventArgs? draft = null;
        agent.CreateClick += (_, e) => draft = e;
        await Show(agent, ElementTheme.Light, 800, 900);
        await Press(Button(agent, "Create agent"));
        expect(draft is { Name: "Inbox helper", ToolIds: ["mail", "calendar"] }, "The new agent has the wrong tools");

        var people = new LitePeopleDirectoryBlock();
        await Show(people, ElementTheme.Light, 800, 600);
        people.Query = "zzz";
        await Task.Delay(300);
        expect(IsShown(people, people.Words.Clear), "Nobody is found and the filters can't be cleared");
        await Press(Button(people, people.Words.Clear));
        expect(people.Query == "" && !IsShown(people, people.Words.Clear), "The filters are not cleared");

        var share = new LiteShareDialogBlock();
        LiteShareInviteEventArgs? invite = null;
        share.InviteClick += (_, e) => invite = e;
        await Show(share, ElementTheme.Light, 480, 600);
        expect(!Button(share, share.Words.Invite).IsEnabled, "Nobody can be invited");
        Find<LitePeoplePicker>(share).First().Selection = [share.Words.People.First(person => person.Id == "dina")];
        await Task.Delay(200);
        if (!Button(share, share.Words.Invite).IsEnabled) expect(false, "A person who is chosen can't be invited");
        else await Press(Button(share, share.Words.Invite));
        expect(invite is not null && share.Members.Count == 4, "The invited person is not in the list");

        var keys = new LiteApiKeysBlock();
        LiteApiKeyEventArgs? asked = null;
        string? removed = null;
        keys.CreateClick += (_, e) => asked = e;
        keys.Removed += (_, id) => removed = id;
        await Show(keys, ElementTheme.Light, 800, 600);
        await Press(Button(keys, keys.Words.Create));
        Find<TextBox>(keys).First(IsVisible).Text = " Shop ";
        await Task.Delay(100);
        await Press(Button(keys, keys.Words.Save));
        expect(asked is { Name: "Shop", Access: LiteKeyAccess.Read }, "The new key has the wrong name or access");
        var answer = keys.AskAsync(keys.Keys[2]);
        await Task.Delay(700);
        await Press(Button(Dialog(keys), keys.Words.Remove));
        await answer;
        expect(removed == "old" && keys.Keys.Count == 2, "The key is not removed");

        var meeting = Meeting();
        LiteMeetingBookingEventArgs? booking = null;
        meeting.BookClick += (_, e) => booking = e;
        await Show(meeting, ElementTheme.Light, 900, 600);
        await Press(Button(meeting, "10:00"));
        var fields = Find<TextBox>(meeting).Where(IsVisible).ToList();
        fields[0].Text = "Ana Putri";
        fields[1].Text = "ana@example.com";
        await Task.Delay(100);
        await Press(Button(meeting, meeting.Words.Book));
        expect(booking is { Time: "10:00", Name: "Ana Putri", Email: "ana@example.com" } && booking.Day == new DateOnly(2027, 1, 4),
            $"The meeting is booked for {booking?.Day} {booking?.Time}");

        var search = new LiteSearchPageBlock { Query = "launch" };
        await Show(search, ElementTheme.Light, 800, 600);
        expect(Find<TextBlock>(search).Any(text => text.Text == "4 results for “launch”"), "The search does not count its results");
        expect(Find<TextBlock>(search).Any(text => text.TextHighlighters.Count > 0), "The word is not marked");
        var kinds = Find<LiteFilterChips>(search).First();
        Tick(kinds, 1);
        await Task.Delay(300);
        expect(Find<TextBlock>(search).Any(text => text.Text == "2 results for “launch”"), "The search does not filter by kind");

        var survey = new LiteFeedbackSurveyBlock();
        LiteSurveyEventArgs? answers = null;
        survey.SendClick += (_, e) => answers = e;
        await Show(survey, ElementTheme.Light, 480, 480);
        expect(!Button(survey, "Next").IsEnabled, "The survey goes on without a score");
        survey.Score = 2;
        await Task.Delay(100);
        await Press(Button(survey, "Next"));
        Tick(Find<LiteFilterChips>(survey).First(), 0);
        await Task.Delay(200);
        await Press(Button(survey, "Next"));
        await Press(Button(survey, "Send"));
        expect(answers is { Score: 2, Reasons: ["Too slow"] }, "The survey sends the wrong answers");
        expect(IsShown(survey, survey.Words.Again), "The survey does not say thank you");
    }

    private async Task CheckShop(Action<bool, string> expect)
    {
        var catalog = new LiteProductCatalogBlock();
        string? added = null;
        catalog.AddClick += (_, id) => added = id;
        await Show(catalog, ElementTheme.Light, 900, 700);
        await Press(Button(catalog, "Add to cart"));
        expect(added == "notebook" && catalog.Cart["notebook"] == 1, $"The first product is {added}");
        expect(IsShown(catalog, "In cart: 1"), "The product does not say that it is in the cart");
        catalog.Query = "mug";
        await Task.Delay(300);
        expect(Find<TextBlock>(catalog).Any(text => text.Text == "1 product"), "The catalog does not count 1 product");

        var cart = new LiteCartBlock { DiscountFor = code => code == "OPENDAY" ? 0.1 : 0 };
        await Show(cart, ElementTheme.Light, 800, 600);
        expect(HasText(cart, "$104.00"), "The cart has the wrong total");
        Find<NumberBox>(cart).First().Value = 2;
        await Task.Delay(200);
        expect(HasText(cart, "$144.00") && HasText(cart, "Free"), "A new amount does not change the price");
        Find<TextBox>(cart).First(box => box.PlaceholderText == cart.Words.Code).Text = "OPENDAY";
        await Task.Delay(100);
        await Press(Button(cart, "Apply"));
        expect(HasText(cart, "$129.60"), "The code does not lower the total");
        await Press(Find<Button>(cart).First(button => AutomationProperties.GetName(button) == "Remove Stone mug"));
        expect(cart.Items.Count == 2, "The product is not removed");
        await Press(Button(cart, "Undo"));
        expect(cart.Items.Count == 3 && cart.Items[1].Id == "mug", "Undo does not bring the product back to its place");

        var checkout = new LiteCheckoutBlock();
        LiteCheckoutEventArgs? order = null;
        checkout.PayClick += (_, e) => order = e;
        await Show(checkout, ElementTheme.Light, 800, 1300);
        expect(!Button(checkout, "Pay $92.00").IsEnabled, "An empty form can be paid");
        foreach (var (header, text) in new[]
        {
            (checkout.Words.Email, "ana@example.com"), (checkout.Words.Name, "Ana Putri"), (checkout.Words.Street, "Jalan Melati 1"),
            (checkout.Words.City, "Jakarta"), (checkout.Words.PostalCode, "12190"), (checkout.Words.Card, "4242424242424242"),
            (checkout.Words.End, "0129"),
        })
        {
            Find<TextBox>(checkout).First(box => box.Header as string == header).Text = text;
        }
        Find<PasswordBox>(checkout).First().Password = "123";
        Find<RadioButton>(checkout).ElementAt(1).IsChecked = true;
        await Task.Delay(300);
        expect(Find<TextBox>(checkout).Any(box => box.Text == "4242 4242 4242 4242"), "The card number is not in groups");
        await Press(Button(checkout, "Pay $100.00"));
        expect(order is { DeliveryId: "fast", CardNumber: "4242424242424242", CardEnd: "0129", Country: "ID" }, "The order is wrong");

        var reviews = new LiteProductReviewsBlock();
        LiteReviewEventArgs? review = null;
        reviews.PostClick += (_, e) => review = e;
        await Show(reviews, ElementTheme.Light, 800, 800);
        Find<ListView>(reviews).First().SelectedIndex = 0;
        await Task.Delay(300);
        expect(HasText(reviews, "Only 5 stars") && !HasText(reviews, "Eko W."), "The reviews are not filtered by score");
        await Press(Button(reviews, "Write a review"));
        Find<RatingControl>(reviews).First(rating => !rating.IsReadOnly).Value = 4;
        Find<TextBox>(reviews).First(IsVisible).Text = "Bright enough.";
        await Task.Delay(100);
        await Press(Button(reviews, "Post review"));
        expect(review is { Stars: 4, Text: "Bright enough." }, "The review is not sent");
        expect(HasText(reviews, "Eko W."), "The filter stays after a new review");
    }

    private async Task CheckWork(Action<bool, string> expect)
    {
        var board = new LiteKanbanBoardBlock();
        await Show(board, ElementTheme.Light, 960, 520);
        Tick(Find<LiteFilterChips>(board).First(), 0);
        await Task.Delay(300);
        expect(HasText(board, "Menu for small phones") && !HasText(board, "Agree on the colors"), "The board does not show the tasks of one person");
        expect(HasText(board, "1 of 6 done"), "The board counts only what is in view");

        var files = new LiteFileBrowserBlock();
        await Show(files, ElementTheme.Light, 800, 600);
        var manager = Find<LiteFileManager>(files).First();
        expect(manager.Files.Count == 9, $"The file browser has {manager.Files.Count} files");

        var task = new LiteTaskDetailBlock();
        await Show(task, ElementTheme.Light, 800, 760);
        await Press(Button(task, "Mark as done"));
        expect(task.Task.State == 3 && IsShown(task, "Open again"), $"A done task has the state {task.Task.State}");
        var step = Find<CheckBox>(task).ElementAt(2);
        new ToggleButtonAutomationPeer(step).Toggle();
        await Task.Delay(100);
        expect(task.Task.Steps[2].Title == "Try it on three real phones", "The steps change their order");
        expect(task.Task is { Labels.Count: 2, People.Count: 1 }, "The labels or people of a task are lost");

        var columns = new LiteColumnChooserBlock();
        await Show(columns, ElementTheme.Light, 800, 480);
        expect(IsShown(columns, "Columns (4)") && HasText(columns, "On track") && !HasText(columns, "$18,000"), "The table has the wrong columns");

        var sheet = new LiteEditableSheetBlock();
        await Show(sheet, ElementTheme.Light, 720, 480);
        expect(HasText(sheet, "$49,900") && !Button(sheet, "Save").IsEnabled, "The sheet does not start with its total");
        var grid = Find<LiteEditableGrid>(sheet).First();
        await Press(Find<Button>(grid).Last());
        expect(HasText(sheet, "1 row changed") && Button(sheet, "Save").IsEnabled, "A new row can not be saved");
        await Press(Button(sheet, "Discard"));
        expect(HasText(sheet, "Everything is saved") && grid.Rows.Count == 5, "Discard keeps the new row");

        var log = new LiteAuditLogBlock();
        await Show(log, ElementTheme.Light, 800, 700);
        log.Query = "bandung";
        await Task.Delay(300);
        expect(HasText(log, "2 entries"), "The log is not searched by place");

        var plan = new LiteProjectTimelineBlock();
        await Show(plan, ElementTheme.Light, 960, 520);
        expect(Find<InfoBar>(plan).First() is { Severity: InfoBarSeverity.Success } early && early.Message.Contains(" 2 days "), "The plan does not count its spare days");
        plan.Tasks = [.. plan.Tasks.Select(one => one.Id == "start" ? one with { End = new DateTime(2027, 3, 1) } : one)];
        expect(Find<InfoBar>(plan).First() is { Severity: InfoBarSeverity.Warning }, "A late plan does not say so");

        var review = new LiteDocumentReviewBlock();
        await Show(review, ElementTheme.Light, 960, 640);
        await Press(Button(review, "Approve"));
        expect(review.IsApproved && HasText(review, "Approved by you"), "The text is not approved");
        var thread = Find<LiteCommentThread>(review).First();
        await Press(Find<Button>(thread).First(one => one.Content as string == LiteDataLabels.Current.Resolve));
        expect(review.Texts[1].IsResolved && HasText(review, "1 open"), "A talk is not settled");
    }

    private async Task CheckMedia(Action<bool, string> expect)
    {
        var product = new LiteProductDetailBlock { IsAdded = true };
        LiteProductAddEventArgs? added = null;
        product.AddClick += (_, e) => added = e;
        await Show(product, ElementTheme.Light, 800, 760);
        expect(IsShown(product, "In your cart"), "The product does not say that it is in the cart");
        expect(Find<RadioButton>(product).First().IsChecked == true, "The first color is not chosen");
        Find<RadioButtons>(product).First().SelectedIndex = 1;
        await Task.Delay(200);
        Find<NumberBox>(product).First().Value = 3;
        await Press(Button(product, "Add to cart"));
        expect(added is { ColorId: "sand", Amount: 3 }, "The wrong product goes in the cart");

        var orders = new LiteOrdersBlock();
        LitePurchaseEventArgs? action = null;
        orders.ActionClick += (_, e) => action = e;
        await Show(orders, ElementTheme.Light, 720, 640);
        await Task.Delay(300);
        await Press(Button(orders, "Track"));
        expect(action is { Number: "10482", Action: LitePurchaseAction.Track }, "The first order can not be tracked");
        var tabs = Find<SelectorBar>(orders).First();
        tabs.SelectedItem = tabs.Items[2];
        await Task.Delay(300);
        expect(HasText(orders, "Delivered on 11 December") && !HasText(orders, "Arrives Tuesday"), "The orders are not filtered");

        var feed = new LiteSocialFeedBlock();
        string? post = null;
        feed.PostClick += (_, text) => post = text;
        await Show(feed, ElementTheme.Light, 608, 860);
        Find<TextBox>(feed).First().Text = " Hello ";
        await Task.Delay(100);
        await Press(Button(feed, "Post"));
        expect(post == "Hello", $"The post is {post}");

        var audio = new LiteAudioPageBlock();
        await Show(audio, ElementTheme.Light, 688, 640);
        expect(Find<LiteAudioPlayer>(audio).First().Title == "A slow morning", "The newest episode is not in the player");
        await Press(Button(audio, "Follow"));
        expect(audio.IsFollowing && IsShown(audio, "Following"), "The show is not followed");
    }

    private async Task CheckCharts(Action<bool, string> expect)
    {
        var goals = new LiteGoalsProgressBlock();
        await Show(goals, ElementTheme.Light, 960, 960);
        await Task.Delay(300);
        expect(goals.Goals.Select(goal => goal.StateAt(goals.Elapsed)).SequenceEqual(
            [LiteGoalState.OnTrack, LiteGoalState.Behind, LiteGoalState.AtRisk, LiteGoalState.OnTrack]), "The goals are not measured against the time");
        await Choose(goals, 1);
        expect(HasText(goals, "Next: Ask 30 days after sign-up") && !HasText(goals, "Next: Launch the student plan"), "The goals are not filtered");

        var comparison = new LitePeriodComparisonBlock();
        await Show(comparison, ElementTheme.Light, 800, 840);
        await Task.Delay(300);
        expect(HasText(comparison, "$48,200") && HasText(comparison, "Before: $42,300"), "The totals are wrong");
        Find<ListView>(comparison).First().SelectedIndex = 3;
        Find<ComboBox>(comparison).First().SelectedIndex = 1;
        await Task.Delay(300);
        expect(HasText(comparison, "Before: $32,800"), "The other period is not used");
        expect(Find<LiteAreaChart>(comparison).First().Title == "Returns", "The chart loses the chosen row with a new period");

        var funnel = new LiteConversionFunnelBlock();
        await Show(funnel, ElementTheme.Light, 960, 640);
        await Task.Delay(300);
        expect(Find<InfoBar>(funnel).First().Title == "Most people leave between Payment and Order", "The biggest loss is not found");
        await Choose(funnel, 2);
        expect(Find<InfoBar>(funnel).First().Title == "Most people leave between Cart and Address", "The biggest loss of a group is not found");

        var usage = new LiteAiUsageBlock();
        bool? stops = null;
        usage.StopsAtBudgetChanged += (_, value) => stops = value;
        await Show(usage, ElementTheme.Light, 800, 1040);
        await Task.Delay(300);
        expect(stops is null, "The switch reports a change that nobody made");
        Find<ToggleSwitch>(usage).First().IsOn = false;
        expect(stops == false && !usage.StopsAtBudget, "Agents still stop at the budget");
        await Choose(usage, 1);
        expect(HasText(usage, "Dina Kusuma"), "The costs are not grouped by person");
    }

    private async Task CheckNavigation(Action<bool, string> expect)
    {
        var tour = new LiteProductTourBlock();
        await Show(tour, ElementTheme.Light, 640, 560);
        await Press(Button(tour, "Take the tour"));
        var stops = Find<LiteCoachmark>(tour).First();
        expect(stops.Step == 0 && stops.Steps.Count == 3, "The tour does not start");
        stops.Step = -1;
        await Task.Delay(300);

        var bulk = new LiteBulkEditBlock { Selected = ["copy", "logos"] };
        await Show(bulk, ElementTheme.Light, 640, 520);
        await Task.Delay(300);
        var bar = Find<LiteActionBar>(bulk).First();
        expect(bar.Count == 2, $"The bar counts {bar.Count} tasks");
        bar.Actions[1].Invoke();
        await Task.Delay(300);
        expect(bulk.Tasks.Count == 3 && bar.Count == 0, "The selected tasks are not archived");
        expect(Find<InfoBar>(bulk).First() is { IsOpen: true, Title: "2 archived" }, "The block does not say what it archived");
        await Press(Button(bulk, "Undo"));
        expect(bulk.Tasks.Count == 5, "Undo does not bring the tasks back");

        var notes = new LiteNoteEditorBlock { OpenId = "ideas" };
        await Show(notes, ElementTheme.Light, 960, 560);
        await Task.Delay(300);
        expect(Find<LiteInlineEdit>(notes).First().Text == "Ideas for later", "The wrong note is open");
        await Press(Find<Button>(notes).First(button => AutomationProperties.GetName(button) == "New note"));
        expect(notes.Notes.Count == 4 && notes.OpenId == notes.Notes[^1].Id, "A new note does not open");
        expect(Find<LiteInlineEdit>(notes).First().Text == "", "A new note has the title of another one");

        var inbox = new LiteNotificationsInboxBlock { OpenId = "invite" };
        await Show(inbox, ElementTheme.Light, 880, 520);
        await Task.Delay(300);
        await Press(Button(inbox, "Accept"));
        expect(inbox.Items[1].IsAccepted == true && HasText(inbox, "You joined the project."), "The invite is not accepted");

        var mail = new LiteMailInboxBlock { OpenId = "press" };
        string? answered = null;
        mail.ReplyClick += (_, id) => answered = id;
        await Show(mail, ElementTheme.Light, 960, 520);
        await Task.Delay(300);
        expect(!mail.Mails[0].IsUnread, "An open mail stays unread");
        await Press(Find<Button>(mail).First(button => AutomationProperties.GetName(button) == "Reply"));
        expect(answered == "press", $"The answer goes to {answered}");
        await Press(Find<Button>(mail).First(button => AutomationProperties.GetName(button) == "Archive"));
        var list = Find<ListView>(mail).First();
        expect(mail.Mails[0].Folder == LiteMailFolder.Archive && mail.OpenId is null && list.Items.Count == 3, "The mail is not archived");
        await Press(Button(mail, "Undo"));
        expect(list.Items.Count == 4, "Undo does not bring the mail back");
        Find<AutoSuggestBox>(mail).First().Text = "harbor";
        await Task.Delay(300);
        expect(list.Items.Count == 1, "The mails are not searched");

        var gallery = new LitePhotoGalleryBlock();
        await Show(gallery, ElementTheme.Light, 960, 720);
        await Task.Delay(300);
        Tick(Find<LiteFilterChips>(gallery).First(), 2);
        await Task.Delay(300);
        var photos = Find<Button>(gallery).Where(button => AutomationProperties.GetName(button).StartsWith("Open ")).ToList();
        expect(photos.Count == 2, $"The evening has {photos.Count} photos");
        await Press(photos[0]);
        var popups = VisualTreeHelper.GetOpenPopupsForXamlRoot(gallery.XamlRoot);
        expect(popups.Count > 0, "A photo does not open");
        foreach (var popup in popups) popup.IsOpen = false;
        await Task.Delay(300);

        var article = new LiteArticleReaderBlock();
        await Show(article, ElementTheme.Light, 720, 640);
        await Task.Delay(300);
        await Choose(article, 2);
        expect(Find<TextBlock>(article).Any(text => text.Text.StartsWith("Every screen") && text.FontSize == 20), "The text does not grow");

        var status = new LiteServiceStatusBlock();
        await Show(status, ElementTheme.Light, 720, 960);
        await Task.Delay(300);
        status.IsFollowing = true;
        expect(Find<ToggleButton>(status).First().Content as string == "We will tell you", "The button does not say that people follow the problem");

        var views = new LiteSavedViewsBlock();
        await Show(views, ElementTheme.Light, 800, 480);
        await Task.Delay(300);
        expect(HasText(views, "2 customers") && HasText(views, "Harbor Labs") && !HasText(views, "Kopi Pagi"), "The view does not filter");
        await Choose(views, 2);
        expect(HasText(views, "3 customers"), "The large teams are not found");
        var open = new LiteFilterGroup("open") { Items = [new LiteFilterRule("rule", "name", LiteFilterOperator.Contains)] };
        expect(views.Customers.All(customer => customer.Fits(open)), "A rule without a value hides customers");
    }

    private static IEnumerable<string> MissingChoices(DependencyObject parent) =>
        from bar in Find<SelectorBar>(parent)
        where IsVisible(bar)
        let shown = Find<SelectorBarItem>(bar).Count(item => item.ActualWidth > 0)
        where shown != bar.Items.Count
        select $"{shown} of {bar.Items.Count} tabs are shown";

    private static async Task Choose(DependencyObject parent, int tab)
    {
        var tabs = Find<SelectorBar>(parent).First();
        tabs.SelectedItem = tabs.Items[tab];
        await Task.Delay(300);
    }

    /// <summary>Turns a chip on or off as a click does.</summary>
    private static void Tick(LiteFilterChips chips, int index)
    {
        var chip = Find<ToggleButton>(chips).ElementAt(index);
        new ToggleButtonAutomationPeer(chip).Toggle();
    }

    private static bool HasText(DependencyObject parent, string words) =>
        Find<TextBlock>(parent).Any(text => text.Text == words && IsVisible(text));

    private static bool IsShown(DependencyObject parent, string name) =>
        Find<Button>(parent).Any(button => button.Content as string == name && IsVisible(button));

    private static bool IsVisible(DependencyObject? element)
    {
        for (; element is not null; element = VisualTreeHelper.GetParent(element))
        {
            if (element is UIElement { Visibility: Visibility.Collapsed }) return false;
        }
        return true;
    }

    private static Button Button(DependencyObject parent, string name) =>
        Find<Button>(parent).First(button => button.Content as string == name);

    private static async Task Press(Button button)
    {
        new ButtonAutomationPeer(button).Invoke();
        await Task.Delay(300);
    }

    private static IEnumerable<T> Find<T>(DependencyObject parent)
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
        {
            var child = VisualTreeHelper.GetChild(parent, i);
            if (child is T found) yield return found;
            foreach (var deeper in Find<T>(child)) yield return deeper;
        }
    }

    private static async Task Save(UIElement element, string name)
    {
        var bitmap = new RenderTargetBitmap();
        await bitmap.RenderAsync(element);
        while (bitmap.PixelWidth == 0 && VisualTreeHelper.GetChildrenCount(element) > 0)
        {
            // A flyout presenter itself draws nothing: its template does.
            element = (UIElement)VisualTreeHelper.GetChild(element, 0);
            await bitmap.RenderAsync(element);
        }
        if (bitmap.PixelWidth == 0) throw new InvalidOperationException($"{name} is empty: {element.GetType().Name} {element.ActualSize}");
        byte[] pixels = (await bitmap.GetPixelsAsync()).ToArray();
        using var stream = new InMemoryRandomAccessStream();
        var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, stream);
        encoder.SetPixelData(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied, (uint)bitmap.PixelWidth, (uint)bitmap.PixelHeight, 96, 96, pixels);
        await encoder.FlushAsync();
        using var file = File.Create(Path.Combine(Pictures, $"{name}.png"));
        await stream.AsStreamForRead().CopyToAsync(file);
    }
}
