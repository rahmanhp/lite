using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One person to invite in <see cref="LiteInviteTeamBlock"/>.</summary>
/// <param name="email">Their email.</param>
/// <param name="role">One of the roles in <see cref="LiteInviteTeamWords"/>.</param>
public sealed class LiteInvite(string email, string role)
{
    public string Email { get; } = email;
    public string Role { get; } = role;
}

/// <summary>The words of <see cref="LiteInviteTeamBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteInviteTeamWords
{
    public string Heading { get; set; } = "Invite your team";
    public string Email { get; set; } = "Email";
    public string EmailHint { get; set; } = "name@example.com";
    public string EmailError { get; set; } = "Enter full emails, like name@example.com.";
    public string Role { get; set; } = "Role";
    public IReadOnlyList<string> Roles { get; set; } = ["Editor", "Viewer"];
    public string Add { get; set; } = "Add another";
    public string Send { get; set; } = "Send invites";
    public string Skip { get; set; } = "Skip";
}

/// <summary>Invite people by email, each with a role.</summary>
public sealed partial class LiteInviteTeamBlock : UserControl
{
    private readonly List<(TextBox Email, ComboBox Role)> _rows = [];

    public LiteInviteTeamBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            if (_rows.Count > 0) return;
            foreach (var invite in Invites) AddRow(invite);
            if (_rows.Count == 0) AddRow(new("", Words.Roles[0]));
        };
    }

    /// <summary>The person invites these people.</summary>
    public event EventHandler<IReadOnlyList<LiteInvite>>? SendClick;
    public event EventHandler? SkipClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteInviteTeamWords Words { get; set; } = new();

    /// <summary>The people that are filled in at the start. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteInvite> Invites { get; set; } = [];

    private void AddRow(LiteInvite invite)
    {
        var email = new TextBox { Header = Words.Email, PlaceholderText = Words.EmailHint, Text = invite.Email };
        var role = new ComboBox
        {
            Header = Words.Role,
            ItemsSource = Words.Roles,
            SelectedItem = invite.Role,
            HorizontalAlignment = HorizontalAlignment.Stretch,
        };
        email.TextChanged += (_, _) => UpdateSend();
        var row = new Grid { ColumnSpacing = 8, ColumnDefinitions = { new() { Width = new(2, GridUnitType.Star) }, new() } };
        Grid.SetColumn(role, 1);
        row.Children.Add(email);
        row.Children.Add(role);
        Rows.Children.Add(row);
        _rows.Add((email, role));
        UpdateSend();
    }

    private void UpdateSend() => SendButton.IsEnabled = _rows.Any(row => row.Email.Text.Trim().Length > 0);

    private void OnAdd(object sender, RoutedEventArgs e)
    {
        AddRow(new("", Words.Roles[0]));
        _rows[^1].Email.Loaded += (field, _) => ((TextBox)field).Focus(FocusState.Programmatic);
    }

    private void OnSend(object sender, RoutedEventArgs e)
    {
        var filled = _rows.Where(row => row.Email.Text.Trim().Length > 0).ToList();
        var wrong = filled.Where(row => !Regex.IsMatch(row.Email.Text.Trim(), @"^\S+@\S+\.\S+$")).ToList();
        ErrorText.Visibility = wrong.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        if (wrong.Count > 0)
        {
            wrong[0].Email.Focus(FocusState.Programmatic);
            return;
        }
        SendClick?.Invoke(this, filled.Select(row => new LiteInvite(row.Email.Text.Trim(), (string)row.Role.SelectedItem)).ToList());
    }

    private void OnSkip(object sender, RoutedEventArgs e) => SkipClick?.Invoke(this, EventArgs.Empty);
}
