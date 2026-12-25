using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace ComponentsTestApp;

/// <summary>The wide data controls in one theme: calendar, plan and board.</summary>
public sealed partial class ScheduleGallery : UserControl
{
    public ScheduleGallery()
    {
        InitializeComponent();
        foreach (var calendar in new[] { Month, Week, Agenda })
        {
            calendar.Day = calendar.Today = Day(16);
            calendar.Events =
            [
                new("standup", "Team standup", Day(14, 9), Day(14, 9.5)),
                new("review", "Design review", Day(16, 10), Day(16, 11.5), Tone: LiteDataTone.Green, Place: "Room 2"),
                new("call", "Call with the client", Day(16, 11), Day(16, 12), Tone: LiteDataTone.Amber, Place: "Online"),
                new("lunch", "Lunch with Citra", Day(16, 13), Day(16, 14), Tone: LiteDataTone.Cyan),
                new("workshop", "Workshop", Day(17), Day(18), true, LiteDataTone.Green, "Bandung"),
                new("dentist", "Dentist", Day(18, 16), Tone: LiteDataTone.Red),
                new("holiday", "Holiday", Day(24), Day(27), true, LiteDataTone.Amber),
            ];
        }
        Plan.Today = Day(16);
        Plan.Tasks =
        [
            new("research", "Talk to customers", Day(7), Day(11), 1, Tone: LiteDataTone.Green),
            new("brief", "Write the brief", Day(14), Day(15), 1, ["research"], LiteDataTone.Green),
            new("design", "Design the pages", Day(16), Day(24), 0.4, ["brief"]),
            new("build", "Build the site", Day(21), Day(39), 0.1),
            new("test", "Test", Day(42), Day(46), After: ["design", "build"], Tone: LiteDataTone.Amber),
            new("launch", "Launch", Day(49), Day(49), After: ["test"], Tone: LiteDataTone.Red, IsMilestone: true),
        ];
        LitePerson ayu = new("ayu", "Ayu Pratama"), dewi = new("dewi", "Dewi Anggraini");
        Board.Columns =
        [
            new("todo", "To do",
            [
                new("1", "Write the FAQ", Label: "Content", Tone: LiteDataTone.Cyan, Note: "18 Dec"),
                new("2", "Choose photos for the home page", "Three of them, all wide.", "Design", LiteDataTone.Blue, ayu),
            ]),
            new("doing", "In progress",
            [
                new("3", "New header", Label: "Design", Tone: LiteDataTone.Blue, Person: ayu, Note: "16 Dec"),
                new("4", "Faster search", Label: "Code", Tone: LiteDataTone.Green, Person: dewi, Note: "17 Dec"),
            ], LiteDataTone.Blue, 1),
            new("done", "Done", [], LiteDataTone.Green),
        ];
    }

    /// <summary>One line per control that does not do what it should. A selector bar makes its items once it is on screen.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        foreach (FrameworkElement control in new FrameworkElement[] { Agenda, Plan })
        {
            control.StartBringIntoView(new BringIntoViewOptions { AnimationDesired = false, HorizontalAlignmentRatio = 0, VerticalAlignmentRatio = 0 });
            await Task.Delay(500);
            int count = Count<SelectorBarItem>(control);
            if (count != 3) problems.Add($"{RequestedTheme} schedule: {control.Name} has {count} of 3 views");
        }
        return problems;
    }

    internal static int Count<T>(DependencyObject parent)
    {
        int count = parent is T ? 1 : 0;
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++) count += Count<T>(VisualTreeHelper.GetChild(parent, i));
        return count;
    }

    /// <summary>A day of December 2026, or of January 2027 after 31.</summary>
    private static DateTime Day(int day, double hour = 0) => new DateTime(2026, 12, 1).AddDays(day - 1).AddHours(hour);
}
