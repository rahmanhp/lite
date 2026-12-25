using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A saved way to pay, in <see cref="LitePaymentMethodsBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Such as Card ending in 4242.</param>
/// <param name="details">When it expires, or how long it takes.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
/// <param name="isExpiring">It expires soon.</param>
public sealed class LitePaymentMethod(string id, string name, string details, string glyph = "\uE8C7", bool isExpiring = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
    public bool IsExpiring { get; } = isExpiring;
}

/// <summary>The words of <see cref="LitePaymentMethodsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePaymentMethodsWords
{
    public string Heading { get; set; } = "Payment methods";
    public string Text { get; set; } = "We charge the default one on the first of each month.";
    public string Add { get; set; } = "Add method";
    public string Default { get; set; } = "Default";
    public string Expiring { get; set; } = "Expires soon";

    /// <summary>{0} is the name of the method.</summary>
    public string More { get; set; } = "Actions for {0}";
    public string Update { get; set; } = "Update";
    public string MakeDefault { get; set; } = "Make default";
    public string Remove { get; set; } = "Remove";
}

/// <summary>
/// Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default one
/// can't be removed.
/// </summary>
public sealed partial class LitePaymentMethodsBlock : UserControl
{
    private IReadOnlyList<LitePaymentMethod> _methods =
    [
        new("card-1", "Card ending in 4242", "Expires 08/2028"),
        new("card-2", "Card ending in 1881", "Expires 01/2027", isExpiring: true),
        new("bank", "Bank account ending in 6789", "Takes 2 to 3 days to arrive", "\uE825"),
    ];
    private string _defaultId = "card-1";

    public LitePaymentMethodsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person picked another default: <see cref="DefaultId"/> has it.</summary>
    public event EventHandler? DefaultChanged;

    /// <summary>The person updates the method with this id.</summary>
    public event EventHandler<string>? UpdateClick;

    /// <summary>The person removes the method with this id. Ask first, then set <see cref="Methods"/> again.</summary>
    public event EventHandler<string>? RemoveClick;
    public event EventHandler? AddClick;

    /// <summary>Set it before the block is shown.</summary>
    public LitePaymentMethodsWords Words { get; set; } = new();

    /// <summary>What is saved now. The defaults are an example.</summary>
    public IReadOnlyList<LitePaymentMethod> Methods
    {
        get => _methods;
        set
        {
            _methods = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The method that is charged.</summary>
    public string DefaultId
    {
        get => _defaultId;
        set
        {
            _defaultId = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>A new list draws every row again, with the new default.</summary>
    private void Fill() => List.ItemsSource = Methods.ToList();

    private void OnDefaultLoaded(object sender, RoutedEventArgs e)
    {
        var pill = (Border)sender;
        ((TextBlock)pill.Child).Text = Words.Default;
        if (pill.DataContext is LitePaymentMethod method && method.Id == DefaultId) pill.Visibility = Visibility.Visible;
    }

    private void OnExpiringLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Expiring;

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LitePaymentMethod method) return;
        string name = string.Format(Words.More, method.Name);
        AutomationProperties.SetName(sender, name);
        ToolTipService.SetToolTip(sender, name);
    }

    private void OnMore(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        if (button.DataContext is not LitePaymentMethod method) return;
        var update = new MenuFlyoutItem { Text = Words.Update };
        update.Click += (_, _) => UpdateClick?.Invoke(this, method.Id);
        var menu = new MenuFlyout { Items = { update } };
        if (method.Id != DefaultId)
        {
            var change = new MenuFlyoutItem { Text = Words.MakeDefault };
            change.Click += (_, _) =>
            {
                DefaultId = method.Id;
                DefaultChanged?.Invoke(this, EventArgs.Empty);
            };
            var remove = new MenuFlyoutItem { Text = Words.Remove };
            remove.Click += (_, _) => RemoveClick?.Invoke(this, method.Id);
            menu.Items.Add(change);
            menu.Items.Add(new MenuFlyoutSeparator());
            menu.Items.Add(remove);
        }
        menu.ShowAt(button);
    }

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);
}
