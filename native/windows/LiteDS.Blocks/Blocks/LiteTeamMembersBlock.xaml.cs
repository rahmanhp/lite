using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One person in <see cref="LiteTeamMembersBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Their name.</param>
/// <param name="role">One of the roles in <see cref="LiteTeamMembersWords"/>.</param>
/// <param name="isInvited">They have an invite but have not joined yet.</param>
public sealed class LiteMember(string id, string name, string role, bool isInvited = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Role { get; } = role;
    public bool IsInvited { get; } = isInvited;
    public bool IsActive => !IsInvited;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Role}";
}

/// <summary>The words of <see cref="LiteTeamMembersBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteTeamMembersWords
{
    public string Search { get; set; } = "Search members";
    public string Role { get; set; } = "Role";
    public string AllRoles { get; set; } = "All roles";
    public IReadOnlyList<string> Roles { get; set; } = ["Owner", "Designer", "Developer"];
    public string Invite { get; set; } = "Invite member";
    public string Active { get; set; } = "Active";
    public string Invited { get; set; } = "Invited";

    /// <summary>{0} is the name of the person.</summary>
    public string More { get; set; } = "More actions for {0}";
    public string ChangeRole { get; set; } = "Change role";
    public string Remove { get; set; } = "Remove from team";
    public IReadOnlyList<LiteMember> Members { get; set; } =
    [
        new("1", "Ana Putri", "Owner"),
        new("2", "Budi Santoso", "Designer"),
        new("3", "Dina Kusuma", "Developer", isInvited: true),
    ];
}

/// <summary>People with their role and status, a search, a filter by role, and what can be done with each of them.</summary>
public sealed partial class LiteTeamMembersBlock : UserControl
{
    public LiteTeamMembersBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            if (Roles.Items.Count > 0) return;
            foreach (string role in Words.Roles.Prepend(Words.AllRoles)) Roles.Items.Add(role);
            Roles.SelectedIndex = 0;
            Show();
        };
    }

    public event EventHandler? InviteClick;

    /// <summary>The person changes the role of the member with this id.</summary>
    public event EventHandler<string>? ChangeRoleClick;

    /// <summary>The person removes the member with this id. Ask first.</summary>
    public event EventHandler<string>? RemoveClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteTeamMembersWords Words { get; set; } = new();

    private void Show() => Members.ItemsSource = Words.Members
        .Where(member => (Roles.SelectedIndex <= 0 || member.Role == Words.Roles[Roles.SelectedIndex - 1])
            && member.Name.Contains(Search.Text.Trim(), StringComparison.CurrentCultureIgnoreCase))
        .ToList();

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnRole(object sender, SelectionChangedEventArgs e) => Show();

    private void OnInvite(object sender, RoutedEventArgs e) => InviteClick?.Invoke(this, EventArgs.Empty);

    private void OnActiveLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Active;

    private void OnInvitedLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Invited;

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteMember member) return;
        string name = string.Format(Words.More, member.Name);
        AutomationProperties.SetName(sender, name);
        ToolTipService.SetToolTip(sender, name);
    }

    private void OnMore(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        if (button.DataContext is not LiteMember member) return;
        var change = new MenuFlyoutItem { Text = Words.ChangeRole };
        change.Click += (_, _) => ChangeRoleClick?.Invoke(this, member.Id);
        var remove = new MenuFlyoutItem { Text = Words.Remove };
        remove.Click += (_, _) => RemoveClick?.Invoke(this, member.Id);
        new MenuFlyout { Items = { change, new MenuFlyoutSeparator(), remove } }.ShowAt(button);
    }
}
