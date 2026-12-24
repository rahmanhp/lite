using System;
using Microsoft.UI.Input;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Windows.System;
using Windows.UI.Core;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Where people write to the assistant. Enter sends, Shift+Enter starts a new line.</summary>
public sealed partial class LitePromptInput : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LitePromptInput, string>(nameof(Text), "", c => c.Update());

    /// <summary>Identifies <see cref="PlaceholderText"/>.</summary>
    public static readonly DependencyProperty PlaceholderTextProperty =
        Property<LitePromptInput, string>(nameof(PlaceholderText), "", c => c.Update());

    /// <summary>Identifies <see cref="AllowsEmptyText"/>.</summary>
    public static readonly DependencyProperty AllowsEmptyTextProperty =
        Property<LitePromptInput, bool>(nameof(AllowsEmptyText), false, c => c.Update());

    /// <summary>Identifies <see cref="IsSendEnabled"/>.</summary>
    public static readonly DependencyProperty IsSendEnabledProperty =
        Property<LitePromptInput, bool>(nameof(IsSendEnabled), true, c => c.Update());

    /// <summary>Identifies <see cref="IsWriting"/>.</summary>
    public static readonly DependencyProperty IsWritingProperty = Property<LitePromptInput, bool>(nameof(IsWriting), false, c => c.Update());

    /// <summary>Identifies <see cref="CanAdd"/>.</summary>
    public static readonly DependencyProperty CanAddProperty = Property<LitePromptInput, bool>(nameof(CanAdd), false, c => c.Update());

    /// <summary>Identifies <see cref="Message"/>.</summary>
    public static readonly DependencyProperty MessageProperty = Property<LitePromptInput, string>(nameof(Message), "", c => c.Update());

    /// <summary>Identifies <see cref="Files"/>.</summary>
    public static readonly DependencyProperty FilesProperty = Property<LitePromptInput, object>(nameof(Files), null, c => c.Update());

    /// <summary>Identifies <see cref="Tools"/>.</summary>
    public static readonly DependencyProperty ToolsProperty = Property<LitePromptInput, object>(nameof(Tools), null, c => c.Update());

    private bool _composing;

    /// <summary>An empty field.</summary>
    public LitePromptInput()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person sends <see cref="Text"/>. Empty it once you have the message.</summary>
    public event EventHandler? SendClick;

    /// <summary>The person stops the reply that is being written.</summary>
    public event EventHandler? StopClick;

    /// <summary>The person wants to add files.</summary>
    public event EventHandler? AddClick;

    /// <summary>What is in the field.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>The hint in an empty field. Without one, "Ask anything".</summary>
    public string PlaceholderText { get => (string)GetValue(PlaceholderTextProperty); set => SetValue(PlaceholderTextProperty, value); }

    /// <summary>True when a message can go without text, for example with only files.</summary>
    public bool AllowsEmptyText { get => (bool)GetValue(AllowsEmptyTextProperty); set => SetValue(AllowsEmptyTextProperty, value); }

    /// <summary>False when something else is in the way, such as a file that still uploads.</summary>
    public bool IsSendEnabled { get => (bool)GetValue(IsSendEnabledProperty); set => SetValue(IsSendEnabledProperty, value); }

    /// <summary>The assistant writes a reply: Send turns into Stop, and people can already type the next message.</summary>
    public bool IsWriting { get => (bool)GetValue(IsWritingProperty); set => SetValue(IsWritingProperty, value); }

    /// <summary>Shows the button that adds files.</summary>
    public bool CanAdd { get => (bool)GetValue(CanAddProperty); set => SetValue(CanAddProperty, value); }

    /// <summary>One line under the field, such as why sending has to wait.</summary>
    public string Message { get => (string)GetValue(MessageProperty); set => SetValue(MessageProperty, value); }

    /// <summary>Above the text: a panel with <see cref="LiteAttachment"/> controls.</summary>
    public object? Files { get => GetValue(FilesProperty); set => SetValue(FilesProperty, value); }

    /// <summary>Next to Add files, such as <see cref="LiteModelPicker"/> and <see cref="LiteContextMeter"/>.</summary>
    public object? Tools { get => GetValue(ToolsProperty); set => SetValue(ToolsProperty, value); }

    private bool Ready => !IsWriting && IsSendEnabled && (AllowsEmptyText || !string.IsNullOrWhiteSpace(Text));

    private void Update()
    {
        if (Box.Text != Text) Box.Text = Text;
        Box.PlaceholderText = PlaceholderText.Length > 0 ? PlaceholderText : Labels.Placeholder;
        AutomationProperties.SetName(Box, Labels.Message);
        AutomationProperties.SetHelpText(Box, Message);
        Add.Describe(Labels.AddFiles);
        Add.Visibility = Shown(CanAdd);
        Send.Describe(IsWriting ? Labels.Stop : Labels.Send);
        Send.IsEnabled = IsWriting || Ready;
        SendIcon.Glyph = IsWriting ? "\uE71A" : "\uE74A";
        Note.Show(Message);
        FilesSlot.Content = Files;
        FilesSlot.Visibility = Shown(Files is not null);
        ToolsSlot.Content = Tools;
    }

    private void OnText(object sender, TextChangedEventArgs e) => Text = Box.Text;

    private void OnFocus(object sender, RoutedEventArgs e) =>
        Field.Style = this.Find(Box.FocusState == FocusState.Unfocused ? "ChatField" : "ChatFieldFocused");

    // While someone picks a word in an input method (Japanese, Chinese…), Enter belongs to that list.
    private void OnCompositionStarted(TextBox sender, TextCompositionStartedEventArgs args) => _composing = true;

    private void OnCompositionEnded(TextBox sender, TextCompositionEndedEventArgs args) => _composing = false;

    private void OnKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key != VirtualKey.Enter || _composing) return;
        if (InputKeyboardSource.GetKeyStateForCurrentThread(VirtualKey.Shift).HasFlag(CoreVirtualKeyStates.Down)) return;
        e.Handled = true;
        Text = Box.Text;
        if (Ready) SendClick?.Invoke(this, EventArgs.Empty);
    }

    private void OnSend(object sender, RoutedEventArgs e)
    {
        if (IsWriting) StopClick?.Invoke(this, EventArgs.Empty);
        else SendClick?.Invoke(this, EventArgs.Empty);
        Box.Focus(FocusState.Programmatic);
    }

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);
}
