using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How many sources a reply has. A click shows them all. Hidden when there are none.</summary>
public sealed partial class LiteSources : UserControl
{
    /// <summary>Hidden: set <see cref="Sources"/>.</summary>
    public LiteSources()
    {
        InitializeComponent();
        Visibility = Shown(false);
    }

    /// <summary>The person opens a source. Without a handler, its page opens in the browser.</summary>
    public event EventHandler<LiteSource>? SourceClick;

    /// <summary>The sources in the order of their numbers in the text.</summary>
    public IReadOnlyList<LiteSource> Sources
    {
        get => List.Sources;
        set
        {
            List.Sources = value;
            Visibility = Shown(value.Count > 0);
            Count.Text = Labels.Sources(value.Count);
            AutomationProperties.SetName(Open, Count.Text);
            Marks.Children.Clear();
            foreach (var (source, index) in value.Take(3).Select((source, index) => (source, index)))
                Marks.Children.Add(ChatLetter.Create(this, source.Title, index, 20, ring: 1.5));
        }
    }

    private void OnSource(object? sender, LiteSource source)
    {
        if (SourceClick is { } handler) handler(this, source);
        else source.Open();
    }
}
