using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How far a <see cref="LiteToolCall"/> is.</summary>
public enum LiteToolCallStatus
{
    /// <summary>Still going on.</summary>
    Running,

    /// <summary>Done.</summary>
    Done,

    /// <summary>It went wrong.</summary>
    Error,
}

/// <summary>One thing the assistant does with a tool.</summary>
public sealed partial class LiteToolCall : UserControl
{
    /// <summary>Identifies <see cref="ToolName"/>.</summary>
    public static readonly DependencyProperty ToolNameProperty = Property<LiteToolCall, string>(nameof(ToolName), "", c => c.Update());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteToolCall, string>(nameof(Details), "", c => c.Update());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty =
        Property<LiteToolCall, LiteToolCallStatus>(nameof(Status), LiteToolCallStatus.Running, c => c.OnStatus());

    /// <summary>Identifies <see cref="Input"/>.</summary>
    public static readonly DependencyProperty InputProperty = Property<LiteToolCall, string>(nameof(Input), "", c => c.Update());

    /// <summary>Identifies <see cref="Output"/>.</summary>
    public static readonly DependencyProperty OutputProperty = Property<LiteToolCall, string>(nameof(Output), "", c => c.Update());

    /// <summary>Identifies <see cref="IsOpen"/>.</summary>
    public static readonly DependencyProperty IsOpenProperty = Property<LiteToolCall, bool>(nameof(IsOpen), false, c => c.Update());

    /// <summary>Identifies <see cref="CanRetry"/>.</summary>
    public static readonly DependencyProperty CanRetryProperty = Property<LiteToolCall, bool>(nameof(CanRetry), false, c => c.Update());

    /// <summary>A tool that is running.</summary>
    public LiteToolCall()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person asked for another try after an error.</summary>
    public event EventHandler? RetryClick;

    /// <summary>What it does in plain words, such as "Search files".</summary>
    public string ToolName { get => (string)GetValue(ToolNameProperty); set => SetValue(ToolNameProperty, value); }

    /// <summary>What it is doing, what came out, or what went wrong.</summary>
    public string Details { get => (string)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>How far it is.</summary>
    public LiteToolCallStatus Status { get => (LiteToolCallStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>The exact data that went in, for people who want to check it.</summary>
    public string Input { get => (string)GetValue(InputProperty); set => SetValue(InputProperty, value); }

    /// <summary>The exact data that came out.</summary>
    public string Output { get => (string)GetValue(OutputProperty); set => SetValue(OutputProperty, value); }

    /// <summary>Shows <see cref="Input"/> and <see cref="Output"/>.</summary>
    public bool IsOpen { get => (bool)GetValue(IsOpenProperty); set => SetValue(IsOpenProperty, value); }

    /// <summary>Shows Try again after an error.</summary>
    public bool CanRetry { get => (bool)GetValue(CanRetryProperty); set => SetValue(CanRetryProperty, value); }

    private void OnStatus()
    {
        Update();
        this.Announce($"{ToolName}, {Details}");
    }

    private void Update()
    {
        bool failed = Status == LiteToolCallStatus.Error, hasInput = Input.Length > 0, hasOutput = Output.Length > 0;
        Ring.IsActive = Status == LiteToolCallStatus.Running;
        Ring.Visibility = Shown(Ring.IsActive);
        Icon.Visibility = Shown(!Ring.IsActive);
        Icon.Glyph = failed ? "\uE783" : "\uE90F";
        Icon.Style = this.Find(failed ? "ChatIconDanger" : "ChatIcon");
        Tile.Style = this.Find(failed ? "ChatTileDanger" : "ChatTile");
        Title.Text = ToolName;
        Info.Style = this.Find(failed ? "ChatCaptionDanger" : "ChatCaption");
        Info.Show(Details);
        Retry.Content = Labels.Retry;
        Retry.Visibility = Shown(failed && CanRetry);
        More.Visibility = Shown(hasInput || hasOutput);
        More.Describe($"{Labels.Details}, {ToolName}");
        More.IsExpanded = IsOpen;
        Chevron.Glyph = IsOpen ? "\uE70E" : "\uE70D";
        Data.Visibility = Shown(IsOpen && (hasInput || hasOutput));
        InputTitle.Text = Labels.Input;
        OutputTitle.Text = Labels.Output;
        InputText.Text = Input;
        OutputText.Text = Output;
        InputTitle.Visibility = InputBox.Visibility = Shown(hasInput);
        OutputTitle.Visibility = OutputBox.Visibility = Shown(hasOutput);
    }

    private void OnMore(object sender, RoutedEventArgs e) => IsOpen = !IsOpen;

    private void OnRetry(object sender, RoutedEventArgs e) => RetryClick?.Invoke(this, EventArgs.Empty);
}
