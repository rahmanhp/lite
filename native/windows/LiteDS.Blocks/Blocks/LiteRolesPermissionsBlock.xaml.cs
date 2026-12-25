using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Something people can be allowed to do, in <see cref="LiteRolesPermissionsBlock"/>.</summary>
/// <param name="name">What it is.</param>
/// <param name="group">The heading it is under.</param>
/// <param name="roles">The roles that can do it.</param>
public sealed class LiteRolePermission(string name, string group, IReadOnlyList<string> roles)
{
    public string Name { get; } = name;
    public string Group { get; } = group;
    public IReadOnlyList<string> Roles { get; } = roles;
}

/// <summary>The words of <see cref="LiteRolesPermissionsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteRolesPermissionsWords
{
    public string Heading { get; set; } = "Roles and permissions";
    public string Text { get; set; } = "What each role can do. Owners can always do everything.";
    public string Permission { get; set; } = "Permission";

    /// <summary>The first one is locked: it can always do everything.</summary>
    public IReadOnlyList<string> Roles { get; set; } = ["Owner", "Editor", "Viewer"];

    /// <summary>{0} is the role and {1} the permission. Narrator reads it for each box.</summary>
    public string Choice { get; set; } = "{0}: {1}";
    public string Saved { get; set; } = "Permissions are up to date.";
    public string ChangesOne { get; set; } = "1 unsaved change";

    /// <summary>{0} is how many boxes changed.</summary>
    public string Changes { get; set; } = "{0} unsaved changes";
    public string Discard { get; set; } = "Discard";
    public string Save { get; set; } = "Save changes";
}

/// <summary>Every permission by role in one table. The first role is locked, and nothing changes until people save.</summary>
public sealed partial class LiteRolesPermissionsBlock : UserControl
{
    private readonly List<(CheckBox Box, LiteRolePermission Permission, string Role)> _boxes = [];
    private IReadOnlyList<LiteRolePermission> _permissions =
    [
        new("View projects", "Projects", ["Owner", "Editor", "Viewer"]),
        new("Edit projects", "Projects", ["Owner", "Editor"]),
        new("Delete projects", "Projects", ["Owner"]),
        new("Invite people", "Workspace", ["Owner", "Editor"]),
        new("See billing", "Workspace", ["Owner"]),
    ];

    public LiteRolesPermissionsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person saves: <see cref="Permissions"/> has the new values.</summary>
    public event EventHandler? SaveClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteRolesPermissionsWords Words { get; set; } = new();

    /// <summary>What is saved. The defaults are an example.</summary>
    public IReadOnlyList<LiteRolePermission> Permissions
    {
        get => _permissions;
        set
        {
            _permissions = value;
            if (IsLoaded) Fill();
        }
    }

    private void Fill()
    {
        _boxes.Clear();
        Table.Children.Clear();
        Table.RowDefinitions.Clear();
        Table.ColumnDefinitions.Clear();
        Table.ColumnDefinitions.Add(new());
        var small = (Style)Resources["Details"];
        AddRow(new TextBlock { Text = Words.Permission, Style = small });
        for (int i = 0; i < Words.Roles.Count; i++)
        {
            Table.ColumnDefinitions.Add(new() { Width = new(72) });
            Put(new TextBlock { Text = Words.Roles[i], Style = small, HorizontalAlignment = HorizontalAlignment.Center }, i + 1);
        }

        string group = "";
        foreach (var permission in Permissions)
        {
            if (permission.Group != group) AddRow(new TextBlock { Text = permission.Group, Style = (Style)Resources["Section"] });
            group = permission.Group;
            var line = new Border { Style = (Style)Resources["Line"] };
            Grid.SetColumnSpan(line, Words.Roles.Count + 1);
            AddRow(line);
            AddRow(new TextBlock { Text = permission.Name, TextWrapping = TextWrapping.Wrap, VerticalAlignment = VerticalAlignment.Center });
            for (int i = 0; i < Words.Roles.Count; i++) AddBox(permission, Words.Roles[i], i);
        }
        Update();
    }

    private void AddBox(LiteRolePermission permission, string role, int index)
    {
        var box = new CheckBox
        {
            IsChecked = permission.Roles.Contains(role),
            IsEnabled = index > 0,
            MinWidth = 0,
            HorizontalAlignment = HorizontalAlignment.Center,
        };
        AutomationProperties.SetName(box, string.Format(Words.Choice, role, permission.Name));
        box.Click += (_, _) => Update();
        _boxes.Add((box, permission, role));
        Put(box, index + 1);
    }

    private void AddRow(FrameworkElement first)
    {
        Table.RowDefinitions.Add(new() { Height = GridLength.Auto });
        Put(first, 0);
    }

    private void Put(FrameworkElement element, int column)
    {
        Grid.SetRow(element, Table.RowDefinitions.Count - 1);
        Grid.SetColumn(element, column);
        Table.Children.Add(element);
    }

    private void Update()
    {
        int changes = _boxes.Count(item => item.Box.IsChecked != item.Permission.Roles.Contains(item.Role));
        Changes.Text = changes == 0 ? Words.Saved : changes == 1 ? Words.ChangesOne : string.Format(Words.Changes, changes);
        DiscardButton.Visibility = SaveButton.Visibility = changes > 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnDiscard(object sender, RoutedEventArgs e) => Fill();

    private void OnSave(object sender, RoutedEventArgs e)
    {
        Permissions = Permissions
            .Select(permission => new LiteRolePermission(
                permission.Name,
                permission.Group,
                _boxes.Where(item => item.Permission == permission && item.Box.IsChecked == true).Select(item => item.Role).ToList()))
            .ToList();
        SaveClick?.Invoke(this, EventArgs.Empty);
    }
}
