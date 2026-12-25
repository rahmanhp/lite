using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteAccessDeniedBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAccessDeniedWords
{
    public string Heading { get; set; } = "You need access";
    public string Text { get; set; } = "“Brand refresh” is only open to the people on the project.";
    public string Owner { get; set; } = "Rahman Haryanto";
    public string OwnerDetails { get; set; } = "Owner, can give you access";
    public string Note { get; set; } = "Note (optional)";
    public string NotePlaceholder { get; set; } = "Say why you need it";
    public string Request { get; set; } = "Request access";
    public string Sent { get; set; } = "Request sent";
    public string SentDetails { get; set; } = "Rahman gets an email now. We will tell you when there is an answer.";
    public string Account { get; set; } = "Signed in as ana@example.com.";
    public string Change { get; set; } = "Use another account";
}

/// <summary>A page people cannot open yet: why, who can change it, and a request with a note.</summary>
public sealed partial class LiteAccessDeniedBlock : UserControl
{
    private bool _isSent;

    public LiteAccessDeniedBlock() => InitializeComponent();

    /// <summary>The person asks for access with this note, which can be empty. Set <see cref="IsSent"/> once it is sent.</summary>
    public event EventHandler<string>? RequestClick;
    public event EventHandler? ChangeAccountClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAccessDeniedWords Words { get; set; } = new();

    /// <summary>The request is on its way.</summary>
    public bool IsSent
    {
        get => _isSent;
        set
        {
            _isSent = value;
            SentBar.IsOpen = value;
            NoteBox.Visibility = RequestButton.Visibility = value ? Visibility.Collapsed : Visibility.Visible;
        }
    }

    private void OnRequest(object sender, RoutedEventArgs e) => RequestClick?.Invoke(this, NoteBox.Text.Trim());

    private void OnChange(object sender, RoutedEventArgs e) => ChangeAccountClick?.Invoke(this, EventArgs.Empty);
}
