using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// The messages of a chat. It follows a reply that grows until people scroll up, and then offers a button back to the end.
/// </summary>
public sealed partial class LiteConversation : UserControl
{
    /// <summary>Identifies <see cref="ItemsSource"/>.</summary>
    public static readonly DependencyProperty ItemsSourceProperty = Property<LiteConversation, object>(nameof(ItemsSource), null, c => c.OnItems());

    /// <summary>Identifies <see cref="ItemTemplate"/>.</summary>
    public static readonly DependencyProperty ItemTemplateProperty =
        Property<LiteConversation, object>(nameof(ItemTemplate), null, c => c.Messages.ItemTemplate = c.ItemTemplate);

    /// <summary>Identifies <see cref="EmptyContent"/>.</summary>
    public static readonly DependencyProperty EmptyContentProperty =
        Property<LiteConversation, object>(nameof(EmptyContent), null, c => c.Update());

    private const double Near = 24;
    private double _offset;
    private bool _following = true;

    /// <summary>Empty: set <see cref="ItemsSource"/> and <see cref="ItemTemplate"/>.</summary>
    public LiteConversation()
    {
        InitializeComponent();
        AutomationProperties.SetName(Scroller, Labels.Conversation);
        Jump.Describe(Labels.JumpToLatest);
        Update();
    }

    /// <summary>The person is at the first message: add older ones at the start of the list. The place on the screen stays.</summary>
    public event EventHandler? ReachedStart;

    /// <summary>The messages from old to new, best an ObservableCollection so new ones show up by themselves.</summary>
    public object? ItemsSource { get => GetValue(ItemsSourceProperty); set => SetValue(ItemsSourceProperty, value); }

    /// <summary>A DataTemplate or a DataTemplateSelector with a <see cref="LiteMessage"/>.</summary>
    public object? ItemTemplate { get => GetValue(ItemTemplateProperty); set => SetValue(ItemTemplateProperty, value); }

    /// <summary>What shows before the first message, such as a title with <see cref="LiteSuggestions"/>.</summary>
    public object? EmptyContent { get => GetValue(EmptyContentProperty); set => SetValue(EmptyContentProperty, value); }

    /// <summary>Goes to the newest message and follows it again. Call it when the person sends one.</summary>
    public void ScrollToLatest()
    {
        _following = true;
        Jump.Visibility = Visibility.Collapsed;
        Scroller.ChangeView(null, Scroller.ScrollableHeight, null);
    }

    private void OnItems()
    {
        if (Messages.ItemsSourceView is { } old) old.CollectionChanged -= OnCollectionChanged;
        Messages.ItemsSource = ItemsSource;
        if (Messages.ItemsSourceView is { } view) view.CollectionChanged += OnCollectionChanged;
        _following = true;
        Update();
    }

    private void OnCollectionChanged(object? sender, System.Collections.Specialized.NotifyCollectionChangedEventArgs e) => Update();

    private void Update()
    {
        EmptySlot.Content = EmptyContent;
        EmptySlot.Visibility = Shown((Messages.ItemsSourceView?.Count ?? 0) == 0);
    }

    private void OnGrown(object sender, SizeChangedEventArgs e)
    {
        if (!_following) return;
        // The scroll viewer learns the new height in this layout pass, so the move waits for the next one.
        DispatcherQueue.TryEnqueue(() =>
        {
            if (_following) Scroller.ChangeView(null, Scroller.ScrollableHeight, null, disableAnimation: true);
        });
    }

    private void OnViewChanged(object? sender, ScrollViewerViewChangedEventArgs e)
    {
        double offset = Scroller.VerticalOffset;
        bool atEnd = offset >= Scroller.ScrollableHeight - Near, wentUp = offset < _offset - 1;
        if (atEnd) _following = true;
        else if (wentUp) _following = false;
        _offset = offset;
        Jump.Visibility = Shown(!_following);
        if (wentUp && offset < Near) ReachedStart?.Invoke(this, EventArgs.Empty);
    }

    private void OnJump(object sender, RoutedEventArgs e)
    {
        ScrollToLatest();
        Scroller.Focus(FocusState.Programmatic);
    }
}
