using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static ComponentsTestApp.MotionCamera;

namespace ComponentsTestApp;

/// <summary>The scenes of <see cref="MotionCamera"/>.</summary>
internal static class MotionScenes
{
    public static IEnumerable<MotionScene> All => [.. Effects, .. Agents, .. Navigation, .. Inputs, .. Data];

    private static StackPanel Column(params UIElement[] children)
    {
        var column = new StackPanel { Spacing = 16 };
        foreach (var child in children) column.Children.Add(child);
        return column;
    }

    private static T Child<T>(FrameworkElement page, int index = 0) where T : UIElement => ((Panel)page).Children.OfType<T>().ElementAt(index);

    private static Border Box(double height, UIElement? child = null, double width = double.NaN) => new()
    {
        Height = height,
        Width = width,
        CornerRadius = new CornerRadius(8),
        Background = new SolidColorBrush(Microsoft.UI.Colors.Gray) { Opacity = 0.15 },
        Child = child,
    };

    private static Border Row(string text) => Box(36, new TextBlock { Text = text, Margin = new Thickness(8) });

    private static Border End(string name, HorizontalAlignment side)
    {
        var end = Box(40, width: 40);
        end.HorizontalAlignment = side;
        LiteAnimatedBeam.SetEnd(end, name);
        return end;
    }

    private static LiteOrbitRing Ring(double radius, bool isReversed, int count)
    {
        var ring = new LiteOrbitRing { Radius = radius, Duration = 4, IsReversed = isReversed };
        for (int i = 0; i < count; i++) ring.Children.Add(Box(30, new TextBlock { Text = $"{i + 1}", Margin = new Thickness(8, 4, 0, 0) }, 30));
        return ring;
    }

    private static LiteBlurFade Fade(string text, double delay, LiteFadeDirection direction) =>
        new() { Delay = delay, Direction = direction, Body = new TextBlock { Text = text, FontSize = 28 } };

    private static LitePerson Person(string name) => new(name, name);

    private static IReadOnlyList<LiteLeaderboardEntry> Board(double third) =>
        [.. new LiteLeaderboardEntry[] { new(Person("Ayu"), 1280), new(Person("Budi"), 1195), new(Person("Citra"), third) }.OrderByDescending(entry => entry.Score)];

    private static readonly MotionScene[] Effects =
    [
        new("effect-text", 330, () => Column(
            new LiteTextReveal { FontSize = 24, Text = "Words that come in one after the other, once they are on the screen." },
            new LiteTextShimmer { FontSize = 16, Text = "Looking through 24 files", Duration = 1.5 },
            new LiteGradientText { FontSize = 32, Text = "Build it once", IsAnimated = true, Duration = 2 },
            new LiteTextScramble { FontSize = 20, Text = "Unlocked in 3 seconds" },
            new LiteTextMorph { FontSize = 24, Text = "Save" },
            new LiteTypewriter { FontSize = 24, Words = ["design", "code"], LetterDuration = 0.06, Pause = 0.5 }),
            async page =>
            {
                await Task.Delay(800);
                Child<LiteTextMorph>(page).Text = "Saving";
                await Task.Delay(800);
                Child<LiteTextMorph>(page).Text = "Saved";
                Child<LiteTextScramble>(page).Text = "Locked again";
            }, 16, 150),
        new("effect-rows", 660, () =>
        {
            string[] names = ["Northwind", "Acme", "Lumen", "Harbor", "Fieldnote"];
            var fades = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 16, Children = { Fade("Up", 0, LiteFadeDirection.Up), Fade("Left", 0.3, LiteFadeDirection.Left), Fade("Down", 0.6, LiteFadeDirection.Down) } };
            var list = new LiteAnimatedList { Interval = 0.5 };
            for (int i = 1; i < 4; i++) list.Items.Add(Row($"Order {i}"));
            return Column(
                new LiteMarquee { Duration = 4, ItemsSource = names }, new LiteMarquee { Duration = 4, IsReversed = true, ItemsSource = names }, fades, list,
                new LiteOrbitingCircles { Width = 200, Rings = { Ring(0.42, false, 3), Ring(0.24, true, 2) } });
        },
            async page =>
            {
                await Task.Delay(2000);
                Child<LiteAnimatedList>(page).Items.Add(Row("Order 4"));
            }, 12, 250),
        new("effect-beams", 330, () => Column(
            new LiteAnimatedBeam
            {
                Beams = [new("a", "app", 40, 2), new("b", "app", 0, 2, 0.5), new("app", "you", 0, 2, IsReversed: true)],
                Body = new Grid
                {
                    Children =
                    {
                        new StackPanel { Spacing = 40, HorizontalAlignment = HorizontalAlignment.Left, Children = { End("a", HorizontalAlignment.Left), End("b", HorizontalAlignment.Left) } },
                        End("app", HorizontalAlignment.Center), End("you", HorizontalAlignment.Right),
                    },
                },
            },
            new Grid { Children = { Box(110), new LiteBorderBeam { Duration = 2, Thickness = 3 }, new LiteBorderBeam { Duration = 2, Thickness = 3, Offset = 0.5 } } }), Every: 200),
        new("effect-backgrounds", 560, () => Column(
            new Grid { Height = 120, Children = { new LiteDotPattern { Shines = true } } },
            new Grid { Height = 120, Children = { new LiteGridPattern { Pulses = true, Squares = [new(3, 1), new(5, 2)] } } },
            new Grid { Height = 120, Children = { new LiteParticles { Speed = 4 } } },
            new Grid { Height = 130, Children = { new LiteConfetti() } }),
            async page =>
            {
                await Task.Delay(400);
                var confetti = (LiteConfetti)((Panel)page).Children.OfType<Grid>().Last().Children[0];
                confetti.Fire();
                await Task.Delay(1000);
                confetti.Fire();
            }, 12, 250),
        new("effect-globe", 520, () =>
        {
            LiteGlobePlace jakarta = new(-6.2, 106.8), tokyo = new(35.7, 139.7);
            return new LiteGlobe { Description = "Offices", Places = [jakarta, tokyo], Arcs = [new(jakarta, tokyo)] };
        }, Frames: 8, Every: 600),
        new("effect-buttons", 420, () => Column(
            new LiteShimmerButton { Text = "Start for free" }, new LiteMagneticButton { Text = "Come closer" },
            new LiteSpotlightCard { Body = new Grid { Height = 80, Children = { new TextBlock { Text = "The light follows the pointer" } } } },
            new LiteTiltCard { Body = new Grid { Height = 100, Children = { new TextBlock { Text = "Leans towards the pointer" } } } }),
            async page =>
            {
                await Task.Delay(300);
                await Drag(Child<LiteMagneticButton>(page), 5, 5, 95, 30, 500);
                await Drag(Child<LiteSpotlightCard>(page), 30, 20, 440, 60, 500);
                await Drag(Child<LiteTiltCard>(page), 30, 20, 450, 90, 500);
                await Drag(Child<LiteTiltCard>(page), 450, 90, 450, 190, 60);
            }, 16, 180),
    ];

    private static readonly MotionScene[] Agents =
    [
        new("chat-work", 360, () => Column(
            new LiteTypingIndicator(), new LiteReasoning { IsThinking = true, Seconds = 3, Body = "Compare the opening hours." },
            new LiteToolCall { ToolName = "Search files", Details = "3 files", Input = "Kyoto" },
            new LiteTaskList { Tasks = [new("Read the brief", LiteWorkStatus.Running), new("Compare the prices")] }),
            async page =>
            {
                await Task.Delay(800);
                Child<LiteReasoning>(page).IsThinking = false;
                Child<LiteToolCall>(page).Status = LiteToolCallStatus.Done;
                Child<LiteTaskList>(page).Tasks = [new("Read the brief", LiteWorkStatus.Done), new("Compare the prices", LiteWorkStatus.Running)];
                await Task.Delay(400);
                Child<LiteReasoning>(page).IsOpen = true;
                Child<LiteToolCall>(page).IsOpen = true;
            }, 14),
        new("agent-voice", 480, () => Column(
            new LiteVoiceInput { Status = LiteVoiceInputStatus.Listening },
            new LiteVoiceOrb { Size = LiteVoiceOrbSize.Large, ShowsLabel = true }),
            async page =>
            {
                var (input, orb) = (Child<LiteVoiceInput>(page), Child<LiteVoiceOrb>(page));
                await Task.Delay(500);
                orb.Status = LiteVoiceOrbStatus.Listening;
                foreach (double level in new[] { 0.2, 0.9, 0.4 })
                {
                    orb.Level = input.Level = level;
                    await Task.Delay(200);
                }
                orb.Status = LiteVoiceOrbStatus.Thinking;
                input.Status = LiteVoiceInputStatus.Processing;
                await Task.Delay(600);
                orb.Status = LiteVoiceOrbStatus.Speaking;
                foreach (double level in new[] { 0.5, 1, 0.3 })
                {
                    orb.Level = level;
                    await Task.Delay(200);
                }
                orb.Status = LiteVoiceOrbStatus.Idle;
            }, 20, 150),
        new("agent-images", 340, () => new LiteImageGeneration
        {
            Prompt = "A quiet street",
            Images = [new("1", "A tree", Status: LiteImageStatus.Creating, Progress: 0.1), new("2", "A house", Status: LiteImageStatus.Creating)],
        },
            async page =>
            {
                await Task.Delay(700);
                ((LiteImageGeneration)page).Images = [new("1", "A tree", Status: LiteImageStatus.Creating, Progress: 0.8), new("2", "A house")];
            }, 12, 150),
        new("agent-workflow", 420, () => new LiteWorkflowCanvas
        {
            Height = 380,
            Steps = [new("a", "New order", "Trigger", LiteWorkStatus.Done), new("b", "Write the email", "Model", LiteWorkStatus.Running), new("c", "Send it")],
            Links = [new("a", "b"), new("b", "c")],
        }, Frames: 8, Every: 150),
    ];

    private static readonly MotionScene[] Navigation =
    [
        new("nav-dock", 200, () => Column(
            new LiteDock { Items = [new("Home", "\uE80F", () => { }, IsActive: true), new("Messages", "\uE8BD", () => { }, Badge: 3), new("Calendar", "\uE787", () => { }), new("Trash", "\uE74D", () => { }, IsSeparated: true)] },
            new LiteStatusIndicator { Text = "Online", Tone = LiteDataTone.Green, Pulses = true },
            new LiteCountdown { End = DateTimeOffset.Now.AddSeconds(65), Units = LiteCountdownUnits.Minutes | LiteCountdownUnits.Seconds }),
            async page =>
            {
                await Task.Delay(300);
                await Drag(Child<LiteDock>(page), 20, 30, 200, 30, 900);
                await Drag(Child<LiteDock>(page), 200, 30, 200, 140, 100);
            }, 14, 150),
        new("nav-progress", 340, () =>
        {
            var text = new StackPanel { Spacing = 8 };
            for (int i = 1; i < 30; i++) text.Children.Add(new TextBlock { Text = $"Line {i}" });
            var scroll = new ScrollViewer { Height = 200, Content = text };
            return Column(new LiteScrollProgress { Target = scroll }, scroll, new LiteScrollToTop { Target = scroll });
        },
            async page =>
            {
                await Task.Delay(200);
                Child<ScrollViewer>(page).ChangeView(null, 400, null, false);
                await Task.Delay(800);
                await AgentGallery.Press(Child<LiteScrollToTop>(page), LiteNavigationLabels.Current.BackToTop);
            }, 16, 100),
        new("nav-speed-dial", 330, () => new Grid { Height = 290, Children = { new LiteSpeedDial { Label = "Create", VerticalAlignment = VerticalAlignment.Bottom, HorizontalAlignment = HorizontalAlignment.Right, Actions = [new("New note", "\uE70B", () => { }), new("Upload a photo", "\uE91B", () => { })] } } },
            async page =>
            {
                var dial = Child<LiteSpeedDial>(page);
                await Task.Delay(100);
                dial.IsOpen = true;
                await Task.Delay(600);
                dial.IsOpen = false;
            }, 16, 80),
        new("nav-action-bar", 260, () => Column(
            new LiteActionBar { Actions = [new("Archive", "\uE7B8", () => { })] },
            new LiteFloatingToolbar { Margin = new Thickness(0, 70, 0, 0), Tools = [new("Bold", "\uE8DD", () => { }, IsOn: true)], Body = new TextBlock { Text = "Select a few words in this text to see the tools." } }),
            async page =>
            {
                await Task.Delay(200);
                Child<LiteActionBar>(page).Count = 2;
                Child<LiteFloatingToolbar>(page).Selection = new Rect(60, 0, 100, 20);
                await Task.Delay(400);
                Child<LiteActionBar>(page).Count = 3;
                Child<LiteFloatingToolbar>(page).Selection = new Rect(160, 0, 100, 20);
                await Task.Delay(300);
                Child<LiteActionBar>(page).Count = 0;
                Child<LiteFloatingToolbar>(page).Selection = null;
            }, 16, 80),
        new("nav-confirm", 150, () => Column(
            new LiteHoldToConfirm { Text = "Hold to delete" },
            new LiteSwipeToConfirm { Text = "Swipe to pay $24.00", Confirm = async () => { await Task.Delay(300); return true; } }),
            async page =>
            {
                var (hold, swipe) = (Child<LiteHoldToConfirm>(page), Child<LiteSwipeToConfirm>(page));
                await Task.Delay(100);
                await Drag(hold, 40, 20, 41, 20, 500, true);
                await Task.Delay(400);
                await Drag(hold, 40, 20, 41, 20, 1500, true);
                await Task.Delay(200);
                await Drag(swipe, 24, 24, 160, 24, 300, true);
                await Task.Delay(400);
                await Drag(swipe, 24, 24, swipe.ActualWidth, 24, 400, true);
            }, 28, 200),
        new("nav-morph", 700, () =>
        {
            var card = new LiteMorphingDialog { Title = "Hills at dawn", Details = "Dieng, Central Java", Width = 240, HorizontalAlignment = HorizontalAlignment.Left, Body = new TextBlock { Text = "Leave before four in the morning.", TextWrapping = TextWrapping.Wrap } };
            return Column(card);
        },
            async page =>
            {
                var card = Child<LiteMorphingDialog>(page);
                await Task.Delay(200);
                card.IsOpen = true;
                await Task.Delay(700);
                card.IsOpen = false;
            }, 16, 80),
        new("nav-coachmark", 330, () =>
        {
            Button first = new() { Content = "New project" }, second = new() { Content = "Invite people", Margin = new Thickness(200, 60, 0, 0) };
            return Column(first, second, new LiteCoachmark { Steps = [new(first, "Start here", "A project holds your files."), new(second, "Then this", "Ask your team to join.")] });
        },
            async page =>
            {
                await Task.Delay(200);
                Child<LiteCoachmark>(page).Start();
                await Task.Delay(700);
                Child<LiteCoachmark>(page).Step = 1;
                await Task.Delay(700);
                Child<LiteCoachmark>(page).Step = -1;
            }, 16, 120),
    ];

    private static readonly MotionScene[] Inputs =
    [
        new("input-keypad", 380, () => new LiteKeypad { Value = "482", Length = 4 },
            async page =>
            {
                await Task.Delay(200);
                ((LiteKeypad)page).Value = "4821";
                await Task.Delay(200);
                ((LiteKeypad)page).IsInvalid = true;
                await Task.Delay(500);
                ((LiteKeypad)page).IsInvalid = false;
                ((LiteKeypad)page).Value = "";
            }, 16, 70),
        new("input-poll", 260, () => new LitePoll { Question = "Where shall we go?", Options = [new("kyoto", "Kyoto", 5), new("nara", "Nara", 2)] },
            async page =>
            {
                await Task.Delay(200);
                ((LitePoll)page).VotedIds = ["kyoto"];
            }, 12, 80),
    ];

    private static readonly MotionScene[] Data =
    [
        new("data-carousel", 250, () =>
        {
            var carousel = new LiteCarousel { Label = "Places", SlideWidth = 240 };
            for (int i = 1; i < 6; i++) carousel.Slides.Add(Box(140, new TextBlock { Text = $"Slide {i}", Margin = new Thickness(16) }));
            return carousel;
        },
            async page =>
            {
                await Task.Delay(300);
                await AgentGallery.Press(page, "Next slide");
                await Task.Delay(600);
                await AgentGallery.Press(page, "Next slide");
            }, 16, 100),
        new("data-numbers", 300, () => Column(new LiteRollingNumber { Text = "12,480", FontSize = 40 }, new LiteLeaderboard { Entries = Board(1110), ShowsBars = true }),
            async page =>
            {
                await Task.Delay(300);
                Child<LiteRollingNumber>(page).Text = "13,951";
                Child<LiteLeaderboard>(page).Entries = Board(1420);
                await Task.Delay(500);
                Child<LiteRollingNumber>(page).Text = "9,951";
            }, 16, 70),
        new("data-deck", 420, () =>
        {
            var deck = new LiteSwipeDeck { LeftText = "Skip", RightText = "Save", CardHeight = 260, CanUndo = true };
            foreach (string dish in new[] { "Chicken soto", "Gado-gado", "Satay", "Rendang" }) deck.Cards.Add(new TextBlock { Text = dish, FontSize = 24, Margin = new Thickness(24) });
            return deck;
        },
            async page =>
            {
                await Task.Delay(200);
                await AgentGallery.Press(page, "Save");
                await Task.Delay(500);
                await AgentGallery.Press(page, "Undo");
                await Task.Delay(500);
                await Drag(page, 240, 100, 300, 105, 250, true);
                await Task.Delay(300);
                await Drag(page, 240, 100, 40, 110, 250, true);
            }, 24, 100),
        new("collab-cursors", 260, () => new LiteLiveCursors { Area = Box(220), Cursors = [new("ayu", "Ayu", 0.1, 0.2)] },
            async page =>
            {
                await Task.Delay(200);
                ((LiteLiveCursors)page).Cursors = [new("ayu", "Ayu", 0.7, 0.3)];
                await Task.Delay(400);
                ((LiteLiveCursors)page).Cursors = [new("ayu", "Ayu", 0.3, 0.8)];
            }, 12, 80),
    ];
}
