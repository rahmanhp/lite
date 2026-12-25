using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteAcceptInviteBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAcceptInviteWords
{
    public string From { get; set; } = "Rahman";
    public string Heading { get; set; } = "Rahman invited you to Lite Design";
    public string Text { get; set; } = "Join as an Editor to work on projects and libraries with the team.";
    public IReadOnlyList<string> People { get; set; } = ["Ana Putri", "Dina Kusuma", "Bima Santoso"];
    public string More { get; set; } = "+9";
    public string Members { get; set; } = "Ana, Dina, Bima and 9 others are here";
    public string Join { get; set; } = "Join workspace";
    public string Decline { get; set; } = "Decline";
    public string Account { get; set; } = "You are signed in as ana@example.com.";
    public string Change { get; set; } = "Use another account";
}

/// <summary>Who invited you, to what and as what, who is already there, and one step to join.</summary>
public sealed partial class LiteAcceptInviteBlock : UserControl
{
    public LiteAcceptInviteBlock() => InitializeComponent();

    public event EventHandler? JoinClick;
    public event EventHandler? DeclineClick;
    public event EventHandler? ChangeAccountClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAcceptInviteWords Words { get; set; } = new();

    private void OnJoin(object sender, RoutedEventArgs e) => JoinClick?.Invoke(this, EventArgs.Empty);

    private void OnDecline(object sender, RoutedEventArgs e) => DeclineClick?.Invoke(this, EventArgs.Empty);

    private void OnChange(object sender, RoutedEventArgs e) => ChangeAccountClick?.Invoke(this, EventArgs.Empty);
}
