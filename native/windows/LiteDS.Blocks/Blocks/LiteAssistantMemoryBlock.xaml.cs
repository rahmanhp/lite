using System;
using System.Collections.ObjectModel;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Windows.System;

namespace LiteDS.Blocks;

/// <summary>Something the assistant remembers, in <see cref="LiteAssistantMemoryBlock"/>.</summary>
/// <param name="text">One plain sentence.</param>
/// <param name="from">Where it comes from.</param>
public sealed class LiteMemory(string text, string from)
{
    public string Text { get; } = text;
    public string From { get; } = from;
}

/// <summary>The words of <see cref="LiteAssistantMemoryBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAssistantMemoryWords
{
    public string Heading { get; set; } = "Memory";
    public string Use { get; set; } = "Use memory";
    public string UseDetails { get; set; } = "Turn it off to start every chat fresh. Nothing is deleted.";
    public string List { get; set; } = "What it remembers";

    /// <summary>{0} is the memory.</summary>
    public string Forget { get; set; } = "Forget: {0}";
    public string Forgotten { get; set; } = "Memory removed.";
    public string Undo { get; set; } = "Undo";
    public string Empty { get; set; } = "Nothing remembered yet.";
    public string Field { get; set; } = "Something to remember";
    public string Add { get; set; } = "Add";
    public string AddedByYou { get; set; } = "Added by you";
}

/// <summary>Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off.</summary>
public sealed partial class LiteAssistantMemoryBlock : UserControl
{
    /// <summary>The memory that was removed last, and where it was.</summary>
    private (LiteMemory Memory, int Index)? _removed;

    public LiteAssistantMemoryBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            UseSwitch.IsOn = IsOn;
            List.ItemsSource = Memories;
            EmptyText.Visibility = Memories.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        };
    }

    /// <summary>The person changed something: <see cref="IsOn"/> and <see cref="Memories"/> have the new values.</summary>
    public event EventHandler? MemoryChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAssistantMemoryWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public bool IsOn { get; set; } = true;

    /// <summary>The defaults are an example. Set it before the block is shown.</summary>
    public ObservableCollection<LiteMemory> Memories { get; set; } =
    [
        new("Writes in Bahasa Indonesia with the team, in English for the site.", "From “Launch week plan”"),
        new("Prefers short answers with the conclusion first.", "From “Survey questions”"),
        new("Works on the Lite design system.", "Added by you"),
    ];

    private void Change()
    {
        EmptyText.Visibility = Memories.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        MemoryChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Add()
    {
        string text = Field.Text.Trim();
        if (text.Length == 0) return;
        Memories.Add(new(text, Words.AddedByYou));
        Field.Text = "";
        Change();
    }

    private void OnUse(object sender, RoutedEventArgs e)
    {
        if (UseSwitch.IsOn == IsOn) return;
        IsOn = UseSwitch.IsOn;
        MemoryChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is LiteMemory memory) AutomationProperties.SetName(sender, string.Format(Words.Forget, memory.Text));
    }

    private void OnForget(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is not LiteMemory memory) return;
        _removed = (memory, Memories.IndexOf(memory));
        Memories.Remove(memory);
        UndoBar.IsOpen = true;
        Change();
    }

    private void OnUndo(object sender, RoutedEventArgs e)
    {
        if (_removed is { } removed) Memories.Insert(Math.Min(removed.Index, Memories.Count), removed.Memory);
        _removed = null;
        UndoBar.IsOpen = false;
        Change();
    }

    private void OnTyping(object sender, TextChangedEventArgs e) => AddButton.IsEnabled = !string.IsNullOrWhiteSpace(Field.Text);

    private void OnKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key == VirtualKey.Enter) Add();
    }

    private void OnAdd(object sender, RoutedEventArgs e) => Add();
}
