using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using LiteDS.Blocks;
using Microsoft.UI.Xaml;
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
        ("app-shell", () => new LiteFilteredListBlock(), "favorites", ["Favorites", "Customers"]),
    ];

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
                await Save(await Show(create(), theme, width, height), $"windows-block-{name}-{suffix}");
            }
            foreach (var (name, create, place, path) in Pages)
            {
                var block = create();
                var shell = new LiteAppShellBlock { SelectedId = place, Path = path, Page = block };
                await Save(await Show(shell, theme, 800, 480), $"windows-block-{name}-{suffix}");
                if (block is LiteConfirmDeleteBlock delete) await SaveDialog(delete, suffix);
            }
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
