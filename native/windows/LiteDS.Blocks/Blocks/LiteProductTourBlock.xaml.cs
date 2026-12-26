using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteProductTourBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProductTourWords
{
    public string Heading { get; set; } = "Projects";
    public string Create { get; set; } = "New project";
    public string Invite { get; set; } = "Invite";
    public string Report { get; set; } = "Weekly report";
    public string ReportText { get; set; } = "Sent every Monday at 9:00";
    public string Open { get; set; } = "Open";

    /// <summary>The name of each project, and how far it is.</summary>
    public IReadOnlyList<LiteKeyValue> Projects { get; set; } =
        [new("Website refresh", "12 of 18 tasks done"), new("Spring campaign", "3 of 9 tasks done")];
    public string Help { get; set; } = "New here? Three stops, less than a minute.";
    public string Start { get; set; } = "Take the tour";
    public string Again { get; set; } = "Take it again";
    public string Done { get; set; } = "That is all. Start with a project of your own.";

    /// <summary>The title and the text of the stops: the new project, the invite and the report.</summary>
    public IReadOnlyList<LiteKeyValue> Stops { get; set; } =
    [
        new("Start here", "A project holds the tasks, files and people of one goal."),
        new("Bring your team", "People you invite see only the projects you share."),
        new("Read it on Monday", "The report sums up the week, so you can skip the status meeting."),
    ];
}

/// <summary>A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop.</summary>
public sealed partial class LiteProductTourBlock : UserControl
{
    public LiteProductTourBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? CreateClick;

    public event EventHandler? InviteClick;

    public event EventHandler? ReportClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProductTourWords Words { get; set; } = new();

    /// <summary>The stop the tour starts at right away, from 0. With -1 it waits until people ask. Set it before the block is shown.</summary>
    public int FirstStop { get; set; } = -1;

    private void Fill()
    {
        FrameworkElement[] targets = [CreateButton, InviteButton, ReportCard];
        Tour.Steps = Words.Stops.Zip(targets, (stop, target) => new LiteCoachmarkStep(target, stop.Label, stop.Value)).ToList();
        if (FirstStop >= 0) Tour.Step = FirstStop;
    }

    private void OnStart(object sender, RoutedEventArgs e) => Tour.Start();

    private void OnCompleted(object? sender, EventArgs e)
    {
        Help.Text = Words.Done;
        StartButton.Content = Words.Again;
    }

    private void OnCreate(object sender, RoutedEventArgs e) => CreateClick?.Invoke(this, EventArgs.Empty);

    private void OnInvite(object sender, RoutedEventArgs e) => InviteClick?.Invoke(this, EventArgs.Empty);

    private void OnOpen(object sender, RoutedEventArgs e) => ReportClick?.Invoke(this, EventArgs.Empty);
}
