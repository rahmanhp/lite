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
            }
            foreach (var (name, create, place, path) in Pages)
            {
                var block = create();
                var shell = new LiteAppShellBlock { SelectedId = place, Path = path, Page = block };
                await Save(await Show(shell, theme, 800, 480), $"windows-block-{name}-{suffix}");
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
