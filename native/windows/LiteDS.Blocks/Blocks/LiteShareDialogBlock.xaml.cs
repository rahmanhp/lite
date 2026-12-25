using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Somebody who can open the file in <see cref="LiteShareDialogBlock"/>.</summary>
/// <param name="person">Who it is.</param>
/// <param name="role">One of the roles; null is the owner.</param>
public sealed class LiteShareMember(LitePerson person, string? role)
{
    public LitePerson Person { get; } = person;
    public string? Role { get; } = role;
    public string Name => Person.Name;
    public string Details => Person.Details ?? "";
    public bool IsOwner => Role is null;
    public bool CanChange => Role is not null;
}

/// <summary>The people that <see cref="LiteShareDialogBlock"/> invites.</summary>
public sealed class LiteShareInviteEventArgs(IReadOnlyList<LitePerson> people, string role) : EventArgs
{
    public IReadOnlyList<LitePerson> People { get; } = people;
    public string Role { get; } = role;
}

/// <summary>The words of <see cref="LiteShareDialogBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteShareDialogWords
{
    public string Heading { get; set; } = "Share “Launch plan”";
    public string Text { get; set; } = "People you add get an email with the link.";
    public string Add { get; set; } = "Add people";
    public string Role { get; set; } = "They can";
    public IReadOnlyList<string> Roles { get; set; } = ["Can view", "Can comment", "Can edit"];
    public string Invite { get; set; } = "Invite";
    public string Who { get; set; } = "People with access";
    public string Owner { get; set; } = "Owner";

    /// <summary>{0} is the name of the person, {1} is the role.</summary>
    public string RoleOf { get; set; } = "Access of {0}: {1}";
    public string Remove { get; set; } = "Remove";
    public string General { get; set; } = "Anyone else";
    public string OnlyPeople { get; set; } = "Only people above";
    public string OnlyPeopleText { get; set; } = "The link opens only for people on the list.";
    public string Anyone { get; set; } = "Anyone with the link";
    public string AnyoneText { get; set; } = "No sign-in needed. They can view.";
    public string Link { get; set; } = "Link";
    public string Address { get; set; } = "https://example.com/files/launch-plan";

    /// <summary>Everybody people can invite.</summary>
    public IReadOnlyList<LitePerson> People { get; set; } =
    [
        new("ana", "Ana Putri", "ana@example.com"),
        new("bima", "Bima Surya", "bima@example.com"),
        new("citra", "Citra Lestari", "citra@example.com"),
        new("dina", "Dina Kusuma", "dina@example.com"),
        new("eko", "Eko Wijaya", "eko@example.com"),
    ];
}

/// <summary>
/// Who can open a file: invite people with a role, change or remove access, and decide what the link does. Show it in a
/// <c>ContentDialog</c> or a small window.
/// </summary>
public sealed partial class LiteShareDialogBlock : UserControl
{
    private IReadOnlyList<LiteShareMember> _members =
    [
        new(new("ana", "Ana Putri", "ana@example.com"), null),
        new(new("bima", "Bima Surya", "bima@example.com"), "Can edit"),
        new(new("citra", "Citra Lestari", "citra@example.com"), "Can view"),
    ];

    public LiteShareDialogBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            RoleBox.SelectedIndex = Math.Max(0, RoleBox.SelectedIndex);
            Update();
            OnLink(this, new());
        };
    }

    /// <summary>The person invites people: they are already in <see cref="Members"/>.</summary>
    public event EventHandler<LiteShareInviteEventArgs>? InviteClick;

    /// <summary>The person gave somebody another role.</summary>
    public event EventHandler<LiteShareMember>? RoleChanged;

    /// <summary>The person took away the access of somebody.</summary>
    public event EventHandler<LiteShareMember>? Removed;

    /// <summary>The person changed what the link does: <see cref="IsPublic"/> has the new value.</summary>
    public event EventHandler? IsPublicChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteShareDialogWords Words { get; set; } = new();

    /// <summary>Who has access now, with the owner first. The defaults are an example.</summary>
    public IReadOnlyList<LiteShareMember> Members
    {
        get => _members;
        set
        {
            _members = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>Anyone with the link can open the file.</summary>
    public bool IsPublic
    {
        get => Anyone.IsChecked == true;
        set => (value ? Anyone : OnlyPeople).IsChecked = true;
    }

    private void Update()
    {
        List.ItemsSource = Members.ToList();
        Picker.People = [.. Words.People.Where(person => Members.All(member => member.Person.Id != person.Id))];
    }

    private void OnPicked(object? sender, EventArgs e) => InviteButton.IsEnabled = Picker.Selection.Count > 0;

    private void OnInvite(object sender, RoutedEventArgs e)
    {
        var (people, role) = (Picker.Selection, Words.Roles[RoleBox.SelectedIndex]);
        Picker.Selection = [];
        Members = [.. Members, .. people.Select(person => new LiteShareMember(person, role))];
        InviteClick?.Invoke(this, new(people, role));
    }

    private void OnOwnerLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Owner;

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteShareMember { Role: { } role } member) return;
        var menu = new MenuFlyout();
        foreach (string other in Words.Roles)
        {
            var entry = new RadioMenuFlyoutItem { Text = other, IsChecked = other == role, GroupName = member.Person.Id };
            entry.Click += (_, _) =>
            {
                var changed = new LiteShareMember(member.Person, other);
                Members = [.. Members.Select(one => one == member ? changed : one)];
                RoleChanged?.Invoke(this, changed);
            };
            menu.Items.Add(entry);
        }
        var remove = new MenuFlyoutItem { Text = Words.Remove };
        remove.Click += (_, _) =>
        {
            Members = [.. Members.Where(one => one != member)];
            Removed?.Invoke(this, member);
        };
        menu.Items.Add(new MenuFlyoutSeparator());
        menu.Items.Add(remove);
        var button = (DropDownButton)sender;
        button.Content = role;
        button.Flyout = menu;
        AutomationProperties.SetName(button, string.Format(Words.RoleOf, member.Name, role));
    }

    private void OnLink(object sender, RoutedEventArgs e)
    {
        if (!IsLoaded) return;
        LinkText.Text = IsPublic ? Words.AnyoneText : Words.OnlyPeopleText;
        if (sender is RadioButton) IsPublicChanged?.Invoke(this, EventArgs.Empty);
    }
}
