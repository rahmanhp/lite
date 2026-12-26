using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace ComponentsTestApp;

public sealed partial class MainWindow : Window
{
    private static readonly string Pictures = Path.Combine(AppContext.BaseDirectory, "gallery");

    public MainWindow()
    {
        InitializeComponent();
        Root.Loaded += async (_, _) =>
        {
            try
            {
                string[] arguments = Environment.GetCommandLineArgs();
                App.Finish(arguments.ElementAtOrDefault(1) == "motion" ? await MotionCamera.Film(this, Root, Pictures, arguments.ElementAtOrDefault(2) ?? "") : await Run());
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
        foreach (var requested in new[] { ElementTheme.Light, ElementTheme.Dark })
        {
            var gallery = new Gallery { RequestedTheme = requested };
            Root.Content = gallery;
            await Task.Delay(1500); // entrance animations
            string theme = gallery.RequestedTheme.ToString().ToLowerInvariant();
            problems.AddRange(gallery.Check());
            await Save(gallery, $"windows-{theme}");
            await SavePopups(gallery, theme);

            var chat = new ChatGallery { RequestedTheme = requested };
            Root.Content = chat;
            await Task.Delay(1500);
            problems.AddRange(chat.Check());
            await Save(chat, $"windows-chat-{theme}");

            var agents = new AgentGallery { RequestedTheme = requested };
            Root.Content = agents;
            await Task.Delay(1500);
            await Save(agents, $"windows-agents-{theme}");
            problems.AddRange(MissingChoices(agents));
            problems.AddRange(await agents.Check());

            var inputs = new InputGallery { RequestedTheme = requested };
            Root.Content = inputs;
            await Task.Delay(1500);
            await Save(inputs, $"windows-inputs-{theme}");
            problems.AddRange(MissingChoices(inputs));
            problems.AddRange(await inputs.Check());

            var navigation = new NavigationGallery { RequestedTheme = requested };
            Root.Content = navigation;
            await Task.Delay(1500);
            await Save(navigation, $"windows-navigation-{theme}");
            problems.AddRange(MissingChoices(navigation));
            problems.AddRange(await navigation.Check());

            var data = new DataGallery { RequestedTheme = requested };
            Root.Content = data;
            await Task.Delay(1500);
            await Save(data, $"windows-data-{theme}");
            problems.AddRange(await data.Check());

            var charts = new ChartGallery { RequestedTheme = requested };
            Root.Content = charts;
            await Task.Delay(1500);
            problems.AddRange(charts.Check());
            await Task.Delay(300);
            await Save(charts, $"windows-charts-{theme}");

            var effects = new EffectGallery { RequestedTheme = requested };
            Root.Content = effects;
            await Task.Delay(1500);
            await Save(effects, $"windows-effects-{theme}");
            problems.AddRange(await effects.Check());
            await Save(effects, $"windows-effects-later-{theme}");

            var schedule = new ScheduleGallery { RequestedTheme = requested };
            Root.Content = schedule;
            await Task.Delay(1500);
            await Save(schedule, $"windows-schedule-{theme}");
            problems.AddRange(MissingChoices(schedule));
            problems.AddRange(await schedule.Check());

            var windows = new ChatWindows { RequestedTheme = requested };
            Root.Content = windows;
            await Task.Delay(1000);
            problems.AddRange(await windows.Check());
            await Save(windows, $"windows-conversation-{theme}");
        }
        return problems.Count == 0 ? null : string.Join(Environment.NewLine, problems);
    }

    /// <summary>Dialog, flyout, menu and tooltip draw in popups of their own, so they get their own pictures.</summary>
    private async Task SavePopups(Gallery gallery, string theme)
    {
        var menu = new MenuFlyout();
        menu.Items.Add(new MenuFlyoutItem { Text = "Copy", KeyboardAcceleratorTextOverride = "Ctrl+C" });
        menu.Items.Add(new MenuFlyoutItem { Text = "Duplicate" });
        menu.Items.Add(new MenuFlyoutSeparator());
        menu.Items.Add(new ToggleMenuFlyoutItem { Text = "Pinned", IsChecked = true });
        menu.Items.Add(new MenuFlyoutItem { Text = "Delete", IsEnabled = false });
        await SaveFlyout(menu, gallery, $"windows-menu-{theme}");

        var text = new StackPanel { Spacing = 8 };
        text.Children.Add(new TextBlock { Text = "Delete this note?" });
        text.Children.Add(new Button { Content = "Delete", Style = (Style)Application.Current.Resources["AccentButtonStyle"] });
        await SaveFlyout(new Flyout { Content = text }, gallery, $"windows-flyout-{theme}");

        var tip = new ToolTip { Content = "Bold (Ctrl+B)", RequestedTheme = gallery.RequestedTheme };
        ToolTipService.SetToolTip(gallery.Anchor, tip);
        tip.IsOpen = true;
        await Task.Delay(500);
        await Save(tip, $"windows-tooltip-{theme}");
        tip.IsOpen = false;

        var dialog = new ContentDialog
        {
            XamlRoot = Root.XamlRoot,
            RequestedTheme = gallery.RequestedTheme,
            Title = "Save changes?",
            Content = "Your changes will be lost if you don't save them.",
            PrimaryButtonText = "Save",
            CloseButtonText = "Cancel",
            DefaultButton = ContentDialogButton.Primary,
        };
        var closed = dialog.ShowAsync();
        await Task.Delay(700);
        await Save(dialog, $"windows-dialog-{theme}");
        dialog.Hide();
        await closed;
    }

    private async Task SaveFlyout(FlyoutBase flyout, Gallery gallery, string name)
    {
        for (int attempt = 0; attempt < 5; attempt++)
        {
            if (!flyout.IsOpen) flyout.ShowAt(gallery.Anchor);
            await Task.Delay(700);
            var presenter = VisualTreeHelper.GetOpenPopupsForXamlRoot(Root.XamlRoot).Select(p => p.Child)
                .FirstOrDefault(c => c is FlyoutPresenter or MenuFlyoutPresenter && c.ActualSize.X > 0);
            if (presenter is null) continue;
            await Save(presenter, name);
            flyout.Hide();
            await Task.Delay(700);
            return;
        }
        throw new InvalidOperationException($"{name} did not open");
    }

    private static IEnumerable<string> MissingChoices(DependencyObject gallery) =>
        from bar in Find<SelectorBar>(gallery)
        let shown = Find<SelectorBarItem>(bar).Count(item => item.ActualWidth > 0)
        where shown != bar.Items.Count
        select $"{bar.Items[0].Text} and its {bar.Items.Count - 1} neighbors: {shown} are shown";

    private static IEnumerable<T> Find<T>(DependencyObject parent)
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
        {
            var child = VisualTreeHelper.GetChild(parent, i);
            if (child is T found) yield return found;
            foreach (var below in Find<T>(child)) yield return below;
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
