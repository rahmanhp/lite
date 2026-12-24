using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How <see cref="LiteSuggestions"/> puts its suggestions.</summary>
public enum LiteSuggestionsLayout
{
    /// <summary>Short ones next to each other, on as many lines as it takes.</summary>
    Row,

    /// <summary>Longer ones under each other.</summary>
    List,
}

/// <summary>Ready messages for the start of a chat or after a reply. A click sends one.</summary>
public sealed partial class LiteSuggestions : UserControl
{
    /// <summary>Identifies <see cref="Layout"/>.</summary>
    public static readonly DependencyProperty LayoutProperty =
        Property<LiteSuggestions, LiteSuggestionsLayout>(nameof(Layout), LiteSuggestionsLayout.Row, c => c.Update());

    private IReadOnlyList<string> _suggestions = [];

    /// <summary>Empty: set <see cref="Suggestions"/>.</summary>
    public LiteSuggestions() => InitializeComponent();

    /// <summary>The person picked this one.</summary>
    public event EventHandler<string>? SuggestionClick;

    /// <summary>Three or four, written as the person would say them.</summary>
    public IReadOnlyList<string> Suggestions
    {
        get => _suggestions;
        set
        {
            _suggestions = value;
            Update();
        }
    }

    /// <summary>Next to each other or under each other.</summary>
    public LiteSuggestionsLayout Layout { get => (LiteSuggestionsLayout)GetValue(LayoutProperty); set => SetValue(LayoutProperty, value); }

    private void Update()
    {
        bool isList = Layout == LiteSuggestionsLayout.List;
        Panel panel = isList ? new StackPanel() : new ChatWrapPanel();
        foreach (string text in _suggestions)
        {
            if (isList && panel.Children.Count > 0) panel.Children.Add(new Border { Style = this.Find("ChatDivider") });
            var button = new Button { Content = text };
            if (isList)
            {
                button.Style = this.Find("ChatRowButton");
                var row = new Grid { ColumnSpacing = 12 };
                row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                row.ColumnDefinitions.Add(new ColumnDefinition());
                row.Children.Add(new FontIcon { Glyph = "\uE72A", FontSize = 14, Style = this.Find("ChatIcon"), MirroredWhenRightToLeft = true });
                var words = new TextBlock { Text = text, Style = this.Find("ChatText") };
                Grid.SetColumn(words, 1);
                row.Children.Add(words);
                button.Content = row;
                Microsoft.UI.Xaml.Automation.AutomationProperties.SetName(button, text);
            }
            button.Click += (_, _) => SuggestionClick?.Invoke(this, text);
            panel.Children.Add(button);
        }
        Slot.Child = panel;
    }
}
