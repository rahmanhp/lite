using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Goes through the versions of a message. Hidden when there is only one.</summary>
public sealed partial class LiteBranchSwitcher : UserControl
{
    /// <summary>Identifies <see cref="Index"/>.</summary>
    public static readonly DependencyProperty IndexProperty = Property<LiteBranchSwitcher, int>(nameof(Index), 0, c => c.Update());

    /// <summary>Identifies <see cref="Count"/>.</summary>
    public static readonly DependencyProperty CountProperty = Property<LiteBranchSwitcher, int>(nameof(Count), 1, c => c.Update());

    /// <summary>Hidden until <see cref="Count"/> is two or more.</summary>
    public LiteBranchSwitcher()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person picked another version. <see cref="Index"/> has the new value.</summary>
    public event EventHandler? IndexChanged;

    /// <summary>The version that shows, from 0.</summary>
    public int Index { get => (int)GetValue(IndexProperty); set => SetValue(IndexProperty, value); }

    /// <summary>How many versions there are.</summary>
    public int Count { get => (int)GetValue(CountProperty); set => SetValue(CountProperty, value); }

    private void Update()
    {
        Visibility = Shown(Count > 1);
        Previous.Describe(Labels.PreviousVersion);
        Next.Describe(Labels.NextVersion);
        Previous.IsEnabled = Index > 0;
        Next.IsEnabled = Index < Count - 1;
        Position.Text = Labels.Version(Index + 1, Count);
    }

    private void OnPrevious(object sender, RoutedEventArgs e) => Go(Index - 1);

    private void OnNext(object sender, RoutedEventArgs e) => Go(Index + 1);

    private void Go(int index)
    {
        Index = index;
        this.Announce(Position.Text);
        IndexChanged?.Invoke(this, EventArgs.Empty);
    }
}
