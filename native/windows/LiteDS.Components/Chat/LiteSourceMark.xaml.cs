using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The number of a source, right after the sentence it backs up.</summary>
public sealed partial class LiteSourceMark : UserControl
{
    /// <summary>Identifies <see cref="Number"/>.</summary>
    public static readonly DependencyProperty NumberProperty = Property<LiteSourceMark, int>(nameof(Number), 1, c => c.Update());

    private LiteSource? _source;

    /// <summary>Set <see cref="Source"/> and <see cref="Number"/>.</summary>
    public LiteSourceMark()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person opens the source. Without a handler, its page opens in the browser.</summary>
    public event EventHandler<LiteSource>? SourceClick;

    /// <summary>Its place in the list of sources, from 1.</summary>
    public int Number { get => (int)GetValue(NumberProperty); set => SetValue(NumberProperty, value); }

    /// <summary>Where the sentence comes from.</summary>
    public LiteSource? Source
    {
        get => _source;
        set
        {
            _source = value;
            Update();
        }
    }

    private void Update()
    {
        Mark.Content = $"{Number}";
        AutomationProperties.SetName(Mark, Labels.Source(Number, _source?.Title ?? ""));
        ToolTipService.SetToolTip(Mark, _source?.Title);
    }

    private void OnClick(object sender, RoutedEventArgs e)
    {
        if (_source is not { } source) return;
        if (SourceClick is { } handler) handler(this, source);
        else source.Open();
    }
}
