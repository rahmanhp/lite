using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace ComponentsTestApp;

/// <summary>Navigation, overlays and feedback in one theme.</summary>
public sealed partial class NavigationGallery : UserControl
{
    private const int Wide = 640, High = 400;
    private int _read, _paid;

    public NavigationGallery()
    {
        InitializeComponent();
        WriteableBitmap dawn = Hills(251, 191, 36), noon = Hills(37, 99, 235);
        LiteAction[] actions = [new("Archive", "\uE7B8", () => { }), new("Download", "\uE896", () => { }), new("Delete", "\uE74D", () => { }, LiteDataTone.Red)];

        Header.Status = new LiteStatusIndicator { Text = "On track", Tone = LiteDataTone.Green };
        Header.Facts = [new("\uE787", "Due 14 March"), new("\uE716", "5 people")];
        Header.Actions = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            Spacing = 8,
            Children = { new Button { Content = "Share" }, new Button { Content = "New task", Style = (Style)Application.Current.Resources["AccentButtonStyle"] } },
        };
        Tree.RootNodes.Add(new TreeViewNode { Content = "src", IsExpanded = true, Children = { new TreeViewNode { Content = "button.tsx" }, new TreeViewNode { Content = "dialog.tsx" } } });
        Tree.RootNodes.Add(new TreeViewNode { Content = "README.md" });
        Dock.Items = [new("Home", "\uE80F", () => { }, IsActive: true), new("Messages", "\uE8BD", () => { }, Badge: 3), new("Calendar", "\uE787", () => { }), new("Trash", "\uE74D", () => { }, IsSeparated: true)];
        Storage.Parts = [new("Photos", 28), new("Files", 14), new("Mail", 6)];
        Storage.Format = amount => $"{amount} GB";
        Seats.Action = new Button { Content = "Upgrade" };
        Launch.End = DateTimeOffset.Now.AddSeconds(187_509.5);
        Offer.End = DateTimeOffset.Now.AddSeconds(599.5);
        Offer.Units = LiteCountdownUnits.Minutes | LiteCountdownUnits.Seconds;
        Progress.Target = Top.Target = Page;

        Create.Actions = [new("New note", "\uE70B", () => { }), new("Upload a photo", "\uE91B", () => { }), new("Record audio", "\uE720", () => { })];
        Bar.Actions = actions;
        Bar.Cleared += (_, _) => Bar.Count = 0;
        Pay.Confirm = async () =>
        {
            await Task.Delay(100);
            return ++_paid > 1;
        };
        Tools.Tools = [new("Bold", "\uE8DD", () => { }, IsOn: true), new("Italic", "\uE8DB", () => { }, IsOn: false), new("Add link", "\uE71B", () => { }, IsSeparated: true)];
        Tools.Body = new TextBlock { Text = "Select a few words in this text to see the tools." };
        Tools.Selection = new Windows.Foundation.Rect(60, 0, 100, 20);
        Place.Picture = dawn;
        Place.Body = new TextBlock { Text = "Leave before four in the morning to be up there for the first light.", TextWrapping = TextWrapping.Wrap };
        News.Items = Bell.Items =
        [
            new("1", "Ayu Pratama left a comment", "5 min ago", "The new header looks great on phones. Can we make the logo a little smaller?", IsUnread: true, new LitePerson("ayu", "Ayu Pratama")),
            new("2", "Budi Santoso invited you to Mobile app", "1 hour ago", IsUnread: true, Person: new LitePerson("budi", "Budi Santoso")) { Actions = [("Accept", () => { }), ("Decline", () => { })] },
            new("3", "Your export is ready", "Yesterday"),
        ];
        News.Footer = new Button { Content = "See all", Style = (Style)Application.Current.Resources["SubtleButtonStyle"] };
        News.AllRead += (_, _) => _read++;
        Tour.Steps = [new(Create, "Start here", "Notes, photos and audio all begin at this button."), new(Bell, "Stay up to date", "Comments and invitations show up here.")];

        Pictures.Pictures = [new(dawn, "Hills at dawn", "The first light of the day."), new(noon, "Hills at noon")];
        Face.Source = dawn;
        Cover.Source = noon;
        Cover.ZoomTo(2);
        Filter.Fields =
        [
            new("name", "Name"),
            new("status", "Status", LiteFilterFieldType.Select) { Options = [("open", "Open"), ("done", "Done")] },
            new("total", "Total", LiteFilterFieldType.Number),
            new("due", "Due date", LiteFilterFieldType.Date),
        ];
        Filter.Filter = new LiteFilterGroup("root")
        {
            Items =
            [
                new LiteFilterRule("1", "status", LiteFilterOperator.Is, "open"),
                new LiteFilterRule("2", "total", LiteFilterOperator.More, "500"),
                new LiteFilterGroup("3", false) { Items = [new LiteFilterRule("4", "name", LiteFilterOperator.Empty), new LiteFilterRule("5", "due", LiteFilterOperator.Before, "2027-01-31")] },
            ],
        };
    }

    /// <summary>One line per control that does not do what it should.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} navigation: {what}");
        }
        int Popups() => VisualTreeHelper.GetOpenPopupsForXamlRoot(XamlRoot).Count;

        await AgentGallery.Press(Bar, LiteNavigationLabels.Current.Clear);
        Is("the selection is cleared", Bar.Count == 0);

        int deleted = 0;
        Hold.Confirmed += (_, _) => deleted++;
        await AgentGallery.Press(Hold, "Hold to delete");
        Is("one press does not delete", deleted == 0);
        await AgentGallery.Press(Hold, "Hold to delete");
        Is("a second press deletes", deleted == 1);

        await AgentGallery.Press(Pay, "Swipe to pay $24.00");
        await Task.Delay(500);
        await AgentGallery.Press(Pay, "Swipe to pay $24.00");
        await Task.Delay(500);
        Is($"people can try again after a payment failed: {_paid}", _paid == 2);
        await AgentGallery.Press(Pay, LiteNavigationLabels.Current.Done);
        Is("a payment is made once", _paid == 2);

        await AgentGallery.Press(News, LiteNavigationLabels.Current.MarkAllRead);
        Is("all messages are read", _read == 1);
        await AgentGallery.Press(Toggle, LiteNavigationLabels.Current.ToDark);
        Is("the toggle goes to dark", Toggle.Theme == ElementTheme.Dark);

        await AgentGallery.Press(Pictures, LiteNavigationLabels.Current.NextPicture);
        Is("the next picture shows", Pictures.Index == 1);

        int before = Popups();
        Place.IsOpen = true;
        await Task.Delay(600);
        Is("the card opens over the window", Popups() == before + 1);
        Place.IsOpen = false;
        await Task.Delay(600);
        Is("the card closes again", Popups() == before && Place.Opacity == 1);

        int tours = 0;
        Tour.Completed += (_, _) => tours++;
        Tour.Start();
        await Task.Delay(600);
        Is("the tour points at the first step", Popups() > before);
        Tour.Step = -1;
        await Task.Delay(600);
        Is("a tour that is closed is not completed", tours == 0 && Popups() == before);

        Is($"the round frame takes the middle: {Face.Area}", Face.Area == new Windows.Foundation.Rect(120, 0, 400, 400));
        Is($"the wide frame is half of the picture: {Cover.Area}", Math.Abs(Cover.Area.Width - 320) < 1 && Cover.Zoom == 2);
        using (var file = new InMemoryRandomAccessStream())
        {
            var picture = (WriteableBitmap)Face.Source!;
            var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, file);
            encoder.SetPixelData(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied, Wide, High, 96, 96, picture.PixelBuffer.ToArray());
            await encoder.FlushAsync();
            using var part = await Face.CropAsync(file);
            Is($"the part has its own size: {part.PixelWidth} x {part.PixelHeight}", part.PixelWidth == 400 && part.PixelHeight == 400);
        }

        int changes = 0;
        Filter.FilterChanged += (_, _) => changes++;
        await AgentGallery.Press(Filter, LiteNavigationLabels.Current.RemoveCondition(2));
        Is($"a condition goes away: {Filter.Filter.Items.Count}", changes > 0 && Filter.Filter.Items.Any(item => item.Id == "3") && Filter.Filter.Items.Count + ((LiteFilterGroup)Filter.Filter.Items[^1]).Items.Count == 4);
        await AgentGallery.Press(Filter, LiteNavigationLabels.Current.AddCondition);
        Is("a condition is added at the end", Filter.Filter.Items[^1] is LiteFilterRule { Field: "name", Comparison: LiteFilterOperator.Contains });
        return problems;
    }

    /// <summary>Hills under a sky, so the pictures need no file.</summary>
    private static WriteableBitmap Hills(byte red, byte green, byte blue)
    {
        var bitmap = new WriteableBitmap(Wide, High);
        byte[] pixels = new byte[Wide * High * 4];
        for (int y = 0; y < High; y++)
        {
            for (int x = 0; x < Wide; x++)
            {
                bool isHill = Math.Pow(x - 190, 2) + Math.Pow(y - 560, 2) < 320 * 320 || Math.Pow(x - 510, 2) + Math.Pow(y - 600, 2) < 320 * 320;
                byte[] color = isHill ? [74, 163, 22, 255] : [blue, green, red, 255];
                color.CopyTo(pixels, ((y * Wide) + x) * 4);
            }
        }
        using var stream = bitmap.PixelBuffer.AsStream();
        stream.Write(pixels, 0, pixels.Length);
        bitmap.Invalidate();
        return bitmap;
    }
}
