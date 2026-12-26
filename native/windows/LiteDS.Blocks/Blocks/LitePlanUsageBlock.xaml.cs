using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LitePlanUsageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePlanUsageWords
{
    public string Heading { get; set; } = "Plan and usage";
    public string Plan { get; set; } = "Team";
    public string Current { get; set; } = "Your plan";
    public string Price { get; set; } = "$96 a month";
    public string Details { get; set; } = "8 people, $12 each. Next payment on 12 January 2027.";
    public string Change { get; set; } = "Change plan";
    public string Cancel { get; set; } = "Cancel plan";
    public string Usage { get; set; } = "Used this month";
    public string UsageNote { get; set; } = "The counts start again on 1 January.";
    public string Storage { get; set; } = "Storage";

    /// <summary>How an amount of storage is written. {0} is the number.</summary>
    public string StorageAmount { get; set; } = "{0:#,0.##} GB";
    public string Seats { get; set; } = "People";
    public string SeatsNote { get; set; } = "Two more people fit in this plan.";
    public string Invite { get; set; } = "Invite";
    public string Exports { get; set; } = "Exports";
    public string ExportsNote { get; set; } = "Exports are used up until 1 January.";
    public string More { get; set; } = "Get more";
    public string Next { get; set; } = "Business gives you more room";
    public string NextText { get; set; } = "2 TB of storage, no limit on exports and single sign-on, for $18 per person.";
    public string Compare { get; set; } = "Compare plans";
}

/// <summary>The plan, its price and the next payment, with everything that has a limit under it.</summary>
public sealed partial class LitePlanUsageBlock : UserControl
{
    public LitePlanUsageBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? ChangePlanClick;

    public event EventHandler? CancelPlanClick;

    public event EventHandler? InviteClick;

    public event EventHandler? MoreExportsClick;

    public event EventHandler? CompareClick;

    /// <summary>Set it before the block is shown.</summary>
    public LitePlanUsageWords Words { get; set; } = new();

    /// <summary>What takes the storage. Set the numbers before the block is shown.</summary>
    public IReadOnlyList<LiteUsagePart> StorageParts { get; set; } = [new("Files", 148), new("Backups", 64)];

    public double StorageLimit { get; set; } = 500;

    public double SeatsUsed { get; set; } = 8;

    public double SeatsLimit { get; set; } = 10;

    public double ExportsUsed { get; set; } = 100;

    public double ExportsLimit { get; set; } = 100;

    private void Fill()
    {
        Storage.Format = value => string.Format(Words.StorageAmount, value);
        Storage.Used = StorageParts.Sum(part => part.Value);
    }

    private void OnChange(object sender, RoutedEventArgs e) => ChangePlanClick?.Invoke(this, EventArgs.Empty);

    private void OnCancel(object sender, RoutedEventArgs e) => CancelPlanClick?.Invoke(this, EventArgs.Empty);

    private void OnInvite(object sender, RoutedEventArgs e) => InviteClick?.Invoke(this, EventArgs.Empty);

    private void OnMore(object sender, RoutedEventArgs e) => MoreExportsClick?.Invoke(this, EventArgs.Empty);

    private void OnCompare(object sender, RoutedEventArgs e) => CompareClick?.Invoke(this, EventArgs.Empty);
}
