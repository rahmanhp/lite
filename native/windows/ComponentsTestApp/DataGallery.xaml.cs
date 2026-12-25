using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace ComponentsTestApp;

/// <summary>The data and collaboration controls in one theme.</summary>
public sealed partial class DataGallery : UserControl
{
    public DataGallery()
    {
        InitializeComponent();
        // The system makes the dots of the carousel once they are on screen.
        Loaded += (_, _) => Places.StartBringIntoView(new BringIntoViewOptions { AnimationDesired = false, VerticalAlignmentRatio = 0 });
        LitePerson ayu = new("ayu", "Ayu Pratama", "Design"), budi = new("budi", "Budi Santoso", "Engineering"), citra = new("citra", "Citra Lestari", "Product");
        LitePerson dewi = new("dewi", "Dewi Anggraini", "Engineering"), eko = new("eko", "Eko Wijaya", "Support");
        Order.Items =
        [
            new("Order placed", "Mon 9:12", "We sent the receipt by email."),
            new("On its way", "Tue 8:05", "The driver is 4 stops away.", LiteTimelineState.Current),
            new("Delivered", "Tue 14:00", State: LiteTimelineState.Upcoming),
        ];
        Company.Items =
        [
            new("Two people and an idea", "2021", "The first version was a spreadsheet.", Glyph: "\uEA80"),
            new("First 1,000 customers", "2023", "The team grew to twelve.", Glyph: "\uEB51", Tone: LiteDataTone.Green),
            new("New office in Bandung", "2025", Glyph: "\uE80F", Tone: LiteDataTone.Amber),
        ];
        Sorted.Items = [new("a", "Read the brief", "10 minutes"), new("b", "Sketch three ideas", "1 hour"), new("c", "Send the notes", IsFixed: true)];
        Facts.Items = [new("Order number", "10482", "10482"), new("Placed", "24 December 2026"), new("Paid with", "Visa ending in 4242"), new("Note for the driver")];
        Server.Items = [new("Region", "Singapore"), new("Memory", "16 GB"), new("Address", "203.0.113.24", "203.0.113.24"), new("System", "Ubuntu 26.04")];
        Plans.Columns = [new("Free", "$0"), new("Team", "$12 a month", true, "Popular"), new("Company", "$28 a month")];
        Plans.Groups =
        [
            new("Work",
            [
                new("Projects", ["3", "No limit", "No limit"]),
                new("Storage", ["2 GB", "100 GB", "1 TB"], "For each person"),
                new("Guests", [false, true, true]),
            ]),
            new("Safety", [new("Two-step sign-in", [true, true, true]), new("Single sign-on", [false, false, true])]),
        ];
        Json.Json = """
            {"id": 10482, "status": "paid", "gift": false, "note": null, "customer": {"name": "Ayu Pratama", "tags": ["newsletter", "returning"]},
             "items": [{"sku": "LAMP-01", "count": 2, "price": 39.50}, {"sku": "RUG-07", "count": 1, "price": 70}], "discounts": []}
            """;
        Song.Peaks = [.. Enumerable.Range(0, 64).Select(i => 0.25 + 0.7 * Math.Abs(Math.Sin(i * 0.55) * Math.Cos(i * 0.13)))];
        Team.Root = new(new("ratna", "Ratna Dewanti", "Chief executive"), [new(citra, [new(ayu)]), new(budi, [new(dewi), new(eko)])]);
        Scores.Entries = [new(budi, 1195, -1), new(ayu, 1280, 2), new(citra, 1110, 0), new(dewi, 1045, 1, true)];
        Files.Files = Shared.Files =
        [
            new("brand", "Brand", LiteFileKind.Folder), new("clients", "Clients", LiteFileKind.Folder),
            new("logo", "Logo.png", LiteFileKind.Image, "brand", 84_000),
            new("plan", "Launch plan.txt", LiteFileKind.Document, Size: 18_400, Changed: "Today"),
            new("budget", "Budget 2027.pdf", LiteFileKind.Pdf, Size: 412_000, Changed: "Yesterday"),
            new("teaser", "Teaser.mp4", LiteFileKind.Video, Size: 48_600_000, Changed: "12 Dec"),
        ];
        Stock.Columns =
        [
            new("product", "Product", 160), new("stock", "In stock", 100, LiteGridKind.Number, Check: text => int.TryParse(text, out int count) && count >= 0 ? null : "Stock can’t be below 0"),
            new("price", "Price", 90, LiteGridKind.Number, true), new("online", "Online", 90, LiteGridKind.Check),
        ];
        Stock.Rows = [Product("1", "Desk lamp", "24", "39", true), Product("2", "Oak shelf", "6", "120", true), Product("3", "Wool rug", "0", "210", false)];
        foreach (string dish in new[] { "Chicken soto", "Gado-gado", "Satay" })
        {
            Deck.Cards.Add(new TextBlock { Text = dish, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center });
        }
        Comments.Me = dewi;
        Comments.Comments =
        [
            new("1", ayu, "@Budi Santoso is this date safe? Testing ends on the 15th.", "2 hours ago", Reactions: [new("👀", 1)]),
            new("2", budi, "Yes, there are three free days after the tests.", "1 hour ago", Reactions: [new("👍", 2, true)]),
            new("3", dewi, "I can start the tests a day earlier if that helps.", "20 min ago", true, true),
        ];
        Feed.Items =
        [
            new("1", ayu, "commented on", "9:41 AM", "Launch plan", "Today", "Is this date safe?", "\uE8BD", LiteDataTone.Blue, true),
            new("2", budi, "finished", "9:05 AM", "Price page", "Today", Glyph: "\uE73E", Tone: LiteDataTone.Green),
            new("3", citra, "added 3 files to", "5:12 PM", "Brand", "Yesterday"),
        ];
        Here.People = [new(dewi), new(ayu), new(budi), new(citra, true), new(eko)];
        Reactions.Reactions = [new("👍", 4, true), new("🎉", 2)];
        Cursors.Cursors = [new("ayu", "Ayu", 0.1, 0.2), new("budi", "Budi", 0.4, 0.45, "Can we make this bigger?")];
        Versions.Versions =
        [
            new("6", "9:41 AM", [ayu, budi], "Today", Summary: "Changed the launch date"),
            new("5", "8:15 AM", [ayu], "Today", Summary: "Added a list of risks"),
            new("4", "5:30 PM", [citra], "Yesterday", "Sent to the client"),
        ];
    }

    private static LiteGridRow Product(string id, string name, string stock, string price, bool isOnline) =>
        new(id, new Dictionary<string, string> { ["product"] = name, ["stock"] = stock, ["price"] = price, ["online"] = isOnline ? "true" : "false" });

    /// <summary>One line per control that does not do what it should.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} data: {what}");
        }

        string closed = LiteDataLabels.Current.HidePeople(5, "Ratna Dewanti");
        Is("the team closes", await AgentGallery.Press(Team, closed) && !await AgentGallery.Press(Team, closed));
        await AgentGallery.Press(Team, LiteDataLabels.Current.ShowPeople(5, "Ratna Dewanti"));
        await AgentGallery.Press(Reactions, "👍 4 reactions");
        Is("a reaction goes off", Reactions.Reactions[0] is { Count: 3, IsMine: false });
        await AgentGallery.Press(Reactions, "👍 3 reactions");
        await AgentGallery.Press(Files, "Brand, 1 item");
        Is("a folder opens", Files.FolderId == "brand");
        Files.FolderId = null;
        await AgentGallery.Press(Versions, "Sent to the client, 5:30 PM, Citra Lestari");
        Is("a version is chosen", Versions.SelectedId == "4");
        Versions.SelectedId = "5";
        await AgentGallery.Press(Comments, "Resolve");
        Is("a thread closes", Comments.IsResolved);
        Comments.IsResolved = false;
        Is("the carousel has a dot per slide", ScheduleGallery.Count<PipsPager>(Places) == 1 && ScheduleGallery.Count<Button>(Places) >= 7);
        await AgentGallery.Press(Places, "Next slide");
        await Task.Delay(700);
        Is("the carousel moves", Places.Index == 1);
        await AgentGallery.Press(Deck, "Save");
        await Task.Delay(700);
        Is("a card goes away", Deck.Index == 1);
        await AgentGallery.Press(Deck, "Undo");
        Is("a card comes back", Deck.Index == 0);
        Number.Text = "$1,430";
        await Task.Delay(600);
        return problems;
    }
}
