using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.ApplicationModel.DataTransfer;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteLoadErrorBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteLoadErrorWords
{
    public string Heading { get; set; } = "We could not load your projects";
    public string Text { get; set; } = "The server took too long to answer. Your work is safe.";
    public string Retry { get; set; } = "Try again";
    public string Retrying { get; set; } = "Trying again…";
    public string Failed { get; set; } = "Still no answer. Wait a minute, then try again.";
    public string Details { get; set; } = "Details for support";
    public string Code { get; set; } = "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41";
    public string Copy { get; set; } = "Copy details";
    public string Copied { get; set; } = "Copied";
}

/// <summary>When a page fails to load: what happened in plain words, a retry that shows it is working, and details to share.</summary>
public sealed partial class LiteLoadErrorBlock : UserControl
{
    private bool _isRetrying;
    private bool _hasFailedAgain;

    public LiteLoadErrorBlock()
    {
        InitializeComponent();
        Loading += (_, _) => Update();
    }

    /// <summary>The person wants another try, also with F5.</summary>
    public event EventHandler? RetryClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteLoadErrorWords Words { get; set; } = new();

    /// <summary>A new try is running.</summary>
    public bool IsRetrying
    {
        get => _isRetrying;
        set
        {
            _isRetrying = value;
            Update();
        }
    }

    /// <summary>The last retry failed too.</summary>
    public bool HasFailedAgain
    {
        get => _hasFailedAgain;
        set
        {
            _hasFailedAgain = value;
            Update();
        }
    }

    /// <summary>The details are open from the start. Set it before the block is shown.</summary>
    public bool ShowsDetails { get; set; }

    private void Update()
    {
        Ring.IsActive = IsRetrying;
        Ring.Visibility = IsRetrying ? Visibility.Visible : Visibility.Collapsed;
        RetryText.Text = IsRetrying ? Words.Retrying : Words.Retry;
        bool hasFailed = HasFailedAgain && !IsRetrying;
        FailedText.Visibility = hasFailed ? Visibility.Visible : Visibility.Collapsed;
        FailedText.Text = hasFailed ? Words.Failed : "";
    }

    private void OnRetry(object sender, RoutedEventArgs e)
    {
        if (!IsRetrying) RetryClick?.Invoke(this, EventArgs.Empty);
    }

    private void OnCopy(object sender, RoutedEventArgs e)
    {
        var package = new DataPackage();
        package.SetText(Words.Code);
        Clipboard.SetContent(package);
        CopyButton.Content = Words.Copied;
    }
}
