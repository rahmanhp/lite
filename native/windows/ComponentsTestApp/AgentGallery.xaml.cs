using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Automation.Provider;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace ComponentsTestApp;

/// <summary>The controls for AI agents and media in one theme.</summary>
public sealed partial class AgentGallery : UserControl
{
    private const string Before = "class Cart\n{\n    List<Item> items;\n\n    int Total()\n    {\n        var sum = 0;\n        return sum;\n    }\n}\n";
    private const string After = "class Cart\n{\n    List<Item> items;\n\n    int Total()\n    {\n        return items.Sum();\n    }\n}\n";

    public AgentGallery()
    {
        InitializeComponent();
        Plan.Steps = [new("Copy the data", "About 2 GB"), new("Test every page"), new("Switch the address")];
        Tasks.Tasks =
        [
            new("Read the brief", LiteWorkStatus.Done),
            new("Compare the prices", LiteWorkStatus.Running, "Page 3 of 8"),
            new("Pick a hotel", LiteWorkStatus.Waiting),
            new("Book the train", LiteWorkStatus.Error, "The card was refused"),
            new("Find a museum", LiteWorkStatus.Skipped),
            new("Write the summary"),
        ];
        Queue.Items = [new("1", "Make the header smaller"), new("2", "Then check it on a phone", "1 image")];
        Researcher.Tools = ["Search", "Browser", "Files"];
        Researcher.Facts = [new("Tokens", "12.4k"), new("Time", "1m 12s")];
        Tree.Agents =
        [
            new("lead", "Lead", LiteWorkStatus.Running, "Plans the trip", "2m 4s")
            {
                Children =
                [
                    new("research", "Research", LiteWorkStatus.Done, "Found 12 places", "48s") { Children = [new("web", "Web search", LiteWorkStatus.Done, Time: "31s")] },
                    new("book", "Booking", LiteWorkStatus.Error, "The site did not answer", "12s"),
                    new("write", "Writer", Task: "Waits for the others"),
                ],
            },
        ];
        Timeline.Spans =
        [
            new("1", "Plan the work", 0, 1.8, LiteRunKind.Model),
            new("2", "Research", 1.8, 7.2, LiteRunKind.Agent),
            new("3", "Search the web", 2.1, 4.6, Depth: 1, Details: "12 results"),
            new("4", "Open a page", 4.6, 5.1, Depth: 1, HasFailed: true),
            new("5", "Allow the payment", 7.2, 9.4, LiteRunKind.Wait),
            new("6", "Write the answer", 9.4, Kind: LiteRunKind.Model),
        ];
        Diff.Before = Split.Before = Before;
        Diff.After = Split.After = After;
        Terminal.Entries =
        [
            new("dotnet test", "\u001b[32m✓\u001b[0m 18 passed\n\u001b[31m✗\u001b[0m 1 failed\n\u001b[90mCartTests\u001b[0m", 1),
            new("dotnet build", "Determining projects to restore..."),
        ];
        Trace.Stack = """
            System.InvalidOperationException: The cart is empty
               at Shop.Cart.Total() in C:\Shop\Cart.cs:line 12
               at Shop.Checkout.Pay(Card card) in C:\Shop\Checkout.cs:line 40
               at System.Threading.Tasks.Task.Execute()
               at Microsoft.UI.Xaml.Application.Start(ApplicationInitializationCallback callback)
            """;
        Trace.Excerpt = new("int Total()\n{\n    if (items.Count == 0) throw new InvalidOperationException();\n    return items.Sum();", 10, 12);
        Results.Suites =
        [
            new("CartTests",
            [
                new("1", "Adds an item", LiteTestStatus.Passed, 0.012),
                new("2", "Removes an item", LiteTestStatus.Failed, 0.031, "Expected 1 item, got 2"),
                new("3", "Keeps the total", LiteTestStatus.Passed, 0.008),
                new("4", "Pays by card", LiteTestStatus.Skipped),
            ]),
        ];
        Images.Images =
        [
            new("1", "Mountains"), new("2", "A tree"), new("3", "A house", Status: LiteImageStatus.Creating, Progress: 0.4), new("4", "A river", Status: LiteImageStatus.Error),
        ];
        Voice.Status = LiteVoiceInputStatus.Listening;
        Transcript.Segments =
        [
            new("Maya", 0, 4, "Shall we look at the plan for Kyoto?"),
            new("Tom", 5, 11, "Yes. I would start with the temples in the east."),
            new("Tom", 11, 14, "They are quiet before eight."),
            new("Maya", 15, 18, "Good idea."),
        ];
        Workflow.Steps =
        [
            new("a", "New order", "Trigger", LiteWorkStatus.Done, "\uE7BF"),
            new("b", "Check the stock", "Tool", LiteWorkStatus.Done),
            new("c", "Ask the manager", "Over €500", LiteWorkStatus.Waiting),
            new("d", "Write the email", "Model", LiteWorkStatus.Running),
            new("e", "Send it"),
        ];
        Workflow.Links = [new("a", "b"), new("b", "c", "Large"), new("b", "d", "Small"), new("c", "e"), new("d", "e")];
    }

    /// <summary>One line per control that does not do what it should.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} agents: {what}");
        }

        Is("two tasks count as done", Tasks.DoneCount == 2);
        Is("the diff finds the changed lines", Diff is { AddedCount: 1, RemovedCount: 2 });
        Is("the terminal copies plain text", Terminal.PlainText.StartsWith("> dotnet test\n✓ 18 passed", StringComparison.Ordinal));
        Is("the trace has four calls", Trace.Frames.Count == 4);
        Is("the trace knows the file", Trace.Frames.ElementAtOrDefault(1) is { File: @"C:\Shop\Checkout.cs", Line: 40, IsFromLibrary: false });
        Is("the trace knows .NET", Trace.Frames.Skip(2).All(frame => frame.IsFromLibrary));
        Is("the results say what failed", Results.Summary == "1 of 4 tests failed");
        Is("the run takes as long as it runs", Math.Abs(Timeline.Total - 11.6) < 0.001);

        int started = 0;
        Plan.StartClick += (_, _) => started++;
        await Press(Plan, "Start");
        Is("the plan starts", started == 1);
        Plan.Status = LitePlanStatus.Approved;
        Is("a started plan has no buttons", !await Press(Plan, "Start"));
        Plan.Status = LitePlanStatus.Ready;

        await Press(Tree, "Lead");
        Is("the tree closes", Tree.ClosedIds.SequenceEqual(["lead"]));
        await Press(Tree, "Lead");
        Is("the tree opens", Tree.ClosedIds.Count == 0);

        double place = double.NaN;
        Transcript.SeekRequested += (_, seconds) => place = seconds;
        await Press(Transcript, "Maya, Good idea., Play from 0:15");
        Is("the transcript plays from a line", place == 15);
        await Press(Images, "Choose A tree");
        Is("the images take a choice", Images.ChosenId == "2");
        Images.ChosenId = "1";
        return problems;
    }

    /// <summary>Clicks the last button with this name, as Narrator does. False when there is none.</summary>
    internal static async Task<bool> Press(Microsoft.UI.Xaml.DependencyObject root, string name)
    {
        var button = Buttons(root).LastOrDefault(item => FrameworkElementAutomationPeer.CreatePeerForElement(item)?.GetName() == name);
        if (button is null) return false;
        // Rows that open answer to ExpandCollapse, all others to Invoke.
        var peer = FrameworkElementAutomationPeer.CreatePeerForElement(button);
        if (peer.GetPattern(PatternInterface.ExpandCollapse) is IExpandCollapseProvider { ExpandCollapseState: Microsoft.UI.Xaml.Automation.ExpandCollapseState.Expanded } open) open.Collapse();
        else if (peer.GetPattern(PatternInterface.ExpandCollapse) is IExpandCollapseProvider closed) closed.Expand();
        else (peer.GetPattern(PatternInterface.Invoke) as IInvokeProvider)?.Invoke();
        await Task.Delay(100);
        return true;
    }

    private static IEnumerable<Button> Buttons(Microsoft.UI.Xaml.DependencyObject root)
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var child = VisualTreeHelper.GetChild(root, i);
            if (child is Button button) yield return button;
            foreach (var inner in Buttons(child)) yield return inner;
        }
    }
}
