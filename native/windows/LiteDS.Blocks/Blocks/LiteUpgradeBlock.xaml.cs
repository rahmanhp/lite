using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One way to pay in <see cref="LiteUpgradeBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Such as "Monthly".</param>
/// <param name="price">Its price, with how often it is charged.</param>
/// <param name="note">What people should know before they pay.</param>
public sealed class LiteUpgradeOption(string id, string name, string price, string note)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Price { get; } = price;
    public string Note { get; } = note;
}

/// <summary>The words of <see cref="LiteUpgradeBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteUpgradeWords
{
    public string Heading { get; set; } = "Do more with Lite Pro";
    public IReadOnlyList<LiteUpgradeOption> Options { get; set; } =
    [
        new("monthly", "Monthly", "Rp49.000 / month", "Cancel anytime in Settings."),
        new("yearly", "Yearly", "Rp490.000 / year", "Cancel anytime in Settings."),
        new("lifetime", "Lifetime", "Rp1.490.000", "Pay once, keep it for good."),
    ];
    public IReadOnlyList<string> Features { get; set; } =
        ["Unlimited projects", "Shared team folders", "Version history for 1 year", "Priority support"];
    public string Start { get; set; } = "Start free trial";
    public string Restore { get; set; } = "Restore purchases";
}

/// <summary>
/// What the paid plan adds, with its price and a way to restore purchases. Buy with the Microsoft Store in
/// <see cref="StartClick"/>, and take the prices from it so they are right for each country.
/// </summary>
public sealed partial class LiteUpgradeBlock : UserControl
{
    public LiteUpgradeBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            if (Options.Items.Count > 0) return;
            foreach (var option in Words.Options) Options.Items.Add(new SelectorBarItem { Text = option.Name });
            Options.SelectedItem = Options.Items[0];
        };
    }

    /// <summary>The person starts with the option with this id.</summary>
    public event EventHandler<string>? StartClick;
    public event EventHandler? RestoreClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteUpgradeWords Words { get; set; } = new();

    private LiteUpgradeOption Selected => Words.Options[Math.Max(0, Options.Items.IndexOf(Options.SelectedItem))];

    private void OnOption(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        PriceText.Text = Selected.Price;
        NoteText.Text = Selected.Note;
    }

    private void OnStart(object sender, RoutedEventArgs e) => StartClick?.Invoke(this, Selected.Id);

    private void OnRestore(object sender, RoutedEventArgs e) => RestoreClick?.Invoke(this, EventArgs.Empty);
}
