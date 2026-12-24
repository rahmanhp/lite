using System;
using System.IO;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How far an upload is.</summary>
public enum LiteAttachmentStatus
{
    /// <summary>Ready to send, or sent.</summary>
    Ready,

    /// <summary>On its way. Set <see cref="LiteAttachment.Progress"/> when you know it.</summary>
    Uploading,

    /// <summary>The upload stopped.</summary>
    Error,
}

/// <summary>A file in the prompt input or in a message.</summary>
public sealed partial class LiteAttachment : UserControl
{
    /// <summary>Identifies <see cref="FileName"/>.</summary>
    public static readonly DependencyProperty FileNameProperty = Property<LiteAttachment, string>(nameof(FileName), "", c => c.Update());

    /// <summary>Identifies <see cref="FileType"/>.</summary>
    public static readonly DependencyProperty FileTypeProperty = Property<LiteAttachment, string>(nameof(FileType), "", c => c.Update());

    /// <summary>Identifies <see cref="FileSize"/>.</summary>
    public static readonly DependencyProperty FileSizeProperty = Property<LiteAttachment, double>(nameof(FileSize), 0, c => c.Update());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty =
        Property<LiteAttachment, LiteAttachmentStatus>(nameof(Status), LiteAttachmentStatus.Ready, c => c.OnStatus());

    /// <summary>Identifies <see cref="Progress"/>.</summary>
    public static readonly DependencyProperty ProgressProperty = Property<LiteAttachment, double>(nameof(Progress), double.NaN, c => c.Update());

    /// <summary>Identifies <see cref="Error"/>.</summary>
    public static readonly DependencyProperty ErrorProperty = Property<LiteAttachment, string>(nameof(Error), "", c => c.Update());

    /// <summary>Identifies <see cref="Thumbnail"/>.</summary>
    public static readonly DependencyProperty ThumbnailProperty = Property<LiteAttachment, object>(nameof(Thumbnail), null, c => c.Update());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteAttachment, bool>(nameof(CanOpen), false, c => c.Update());

    /// <summary>Identifies <see cref="CanRetry"/>.</summary>
    public static readonly DependencyProperty CanRetryProperty = Property<LiteAttachment, bool>(nameof(CanRetry), false, c => c.Update());

    /// <summary>Identifies <see cref="CanRemove"/>.</summary>
    public static readonly DependencyProperty CanRemoveProperty = Property<LiteAttachment, bool>(nameof(CanRemove), false, c => c.Update());

    /// <summary>A file that is ready.</summary>
    public LiteAttachment()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person opens the file.</summary>
    public event EventHandler? OpenClick;

    /// <summary>The person asked for another try after an error.</summary>
    public event EventHandler? RetryClick;

    /// <summary>The person takes the file out.</summary>
    public event EventHandler? RemoveClick;

    /// <summary>The name with its extension.</summary>
    public string FileName { get => (string)GetValue(FileNameProperty); set => SetValue(FileNameProperty, value); }

    /// <summary>The type to show. Without one, the extension, such as "PDF".</summary>
    public string FileType { get => (string)GetValue(FileTypeProperty); set => SetValue(FileTypeProperty, value); }

    /// <summary>The size in bytes. 0 when you don't know.</summary>
    public double FileSize { get => (double)GetValue(FileSizeProperty); set => SetValue(FileSizeProperty, value); }

    /// <summary>How far the upload is.</summary>
    public LiteAttachmentStatus Status { get => (LiteAttachmentStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>From 0 to 1 while it uploads. <see cref="double.NaN"/> when you don't know.</summary>
    public double Progress { get => (double)GetValue(ProgressProperty); set => SetValue(ProgressProperty, value); }

    /// <summary>What went wrong. Without one, "Upload failed".</summary>
    public string Error { get => (string)GetValue(ErrorProperty); set => SetValue(ErrorProperty, value); }

    /// <summary>A small picture in place of the icon, such as an Image with Stretch set to UniformToFill.</summary>
    public object? Thumbnail { get => GetValue(ThumbnailProperty); set => SetValue(ThumbnailProperty, value); }

    /// <summary>A click on the file opens it.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    /// <summary>Shows Try again after an error.</summary>
    public bool CanRetry { get => (bool)GetValue(CanRetryProperty); set => SetValue(CanRetryProperty, value); }

    /// <summary>Shows Remove.</summary>
    public bool CanRemove { get => (bool)GetValue(CanRemoveProperty); set => SetValue(CanRemoveProperty, value); }

    private void OnStatus()
    {
        Update();
        if (Status == LiteAttachmentStatus.Error) this.Announce($"{FileName}, {Info.Text}");
    }

    private void Update()
    {
        bool failed = Status == LiteAttachmentStatus.Error, uploading = Status == LiteAttachmentStatus.Uploading;
        string type = FileType.Length > 0 ? FileType : Path.GetExtension(FileName).TrimStart('.').ToUpperInvariant();
        string size = FileSize > 0 ? ChatParts.FileSize((long)FileSize) : "";
        Title.Text = FileName;
        Info.Style = this.Find(failed ? "ChatCaptionDanger" : "ChatCaption");
        Info.Show(Status switch
        {
            LiteAttachmentStatus.Uploading => double.IsNaN(Progress) ? Labels.Uploading : $"{Labels.Uploading} {Percent(Progress)}",
            LiteAttachmentStatus.Error => Error.Length > 0 ? Error : Labels.UploadFailed,
            _ => string.Join(" \u00B7 ", new[] { type, size }.Where(part => part.Length > 0)),
        });

        Ring.IsActive = uploading;
        Ring.IsIndeterminate = double.IsNaN(Progress);
        Ring.Value = double.IsNaN(Progress) ? 0 : Math.Clamp(Progress, 0, 1) * 100;
        Ring.Visibility = Shown(uploading);
        Picture.Content = Thumbnail;
        Picture.Visibility = Shown(!uploading && !failed && Thumbnail is not null);
        Icon.Visibility = Shown(!uploading && (failed || Thumbnail is null));
        Icon.Glyph = failed ? "\uE783" : "\uE8A5";
        Icon.Style = this.Find(failed ? "ChatIconDanger" : "ChatIcon");
        Tile.Style = this.Find(failed ? "ChatTileDanger" : "ChatTile");

        Open.Visibility = Shown(CanOpen);
        AutomationProperties.SetName(Open, FileName);
        Retry.Visibility = Shown(failed && CanRetry);
        Retry.Describe(Labels.Retry);
        Remove.Visibility = Shown(CanRemove);
        Remove.Describe(Labels.Remove(FileName));
        ToolTipService.SetToolTip(this, FileName);
    }

    private void OnOpen(object sender, RoutedEventArgs e) => OpenClick?.Invoke(this, EventArgs.Empty);

    private void OnRetry(object sender, RoutedEventArgs e) => RetryClick?.Invoke(this, EventArgs.Empty);

    private void OnRemove(object sender, RoutedEventArgs e) => RemoveClick?.Invoke(this, EventArgs.Empty);
}
