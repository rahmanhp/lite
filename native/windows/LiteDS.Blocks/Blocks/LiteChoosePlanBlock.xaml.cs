using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One plan of <see cref="LiteChoosePlanBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Its name.</param>
/// <param name="price">Its price, with how often it is charged.</param>
public sealed class LitePricingPlan(string id, string name, string price)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Price { get; } = price;
}

/// <summary>The words of <see cref="LiteChoosePlanBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteChoosePlanWords
{
    public string Heading { get; set; } = "Choose a plan";
    public IReadOnlyList<LitePricingPlan> Plans { get; set; } =
    [
        new("free", "Free", "Rp0"),
        new("pro", "Pro", "Rp49.000 / month"),
        new("team", "Team", "Rp39.000 / person / month"),
    ];
    public string Continue { get; set; } = "Continue";
    public string Back { get; set; } = "Back";
}

/// <summary>Plans as radio buttons, with the price of each at the end of its row.</summary>
public sealed partial class LiteChoosePlanBlock : UserControl
{
    public LiteChoosePlanBlock()
    {
        InitializeComponent();
        Loading += (_, _) => SelectedId ??= Words.Plans.FirstOrDefault()?.Id;
    }

    /// <summary>The person goes on with <see cref="SelectedId"/>.</summary>
    public event EventHandler? ContinueClick;
    public event EventHandler? BackClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteChoosePlanWords Words { get; set; } = new();

    /// <summary>The plan that is chosen, the first one at the start. Set it before the block is shown.</summary>
    public string? SelectedId { get; set; }

    private void OnPlanLoaded(object sender, RoutedEventArgs e)
    {
        var button = (RadioButton)sender;
        if (button.DataContext is not LitePricingPlan plan) return;
        // Narrator reads the price with the name.
        AutomationProperties.SetName(button, $"{plan.Name}, {plan.Price}");
        button.IsChecked = plan.Id == SelectedId;
    }

    private void OnChecked(object sender, RoutedEventArgs e)
    {
        if (((RadioButton)sender).DataContext is LitePricingPlan plan) SelectedId = plan.Id;
    }

    private void OnContinue(object sender, RoutedEventArgs e) => ContinueClick?.Invoke(this, EventArgs.Empty);

    private void OnBack(object sender, RoutedEventArgs e) => BackClick?.Invoke(this, EventArgs.Empty);
}
