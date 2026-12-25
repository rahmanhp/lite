using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One account in <see cref="LiteAccountSwitcherBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">The person or the workspace.</param>
/// <param name="email">Its email.</param>
/// <param name="isSignedOut">People have to sign in again to open it.</param>
public sealed class LiteAccount(string id, string name, string email, bool isSignedOut = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Email { get; } = email;
    public bool IsSignedOut { get; } = isSignedOut;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Email}";
}

/// <summary>The words of <see cref="LiteAccountSwitcherBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAccountSwitcherWords
{
    public string Heading { get; set; } = "Accounts";
    public IReadOnlyList<LiteAccount> Accounts { get; set; } =
    [
        new("ana", "Ana Putri", "ana@example.com"),
        new("lite", "Lite Design", "design@example.com"),
        new("biru", "Studio Biru", "hello@example.com", isSignedOut: true),
    ];
    public string SignedOut { get; set; } = "Signed out";
    public string Add { get; set; } = "Add another account";
    public string SignOut { get; set; } = "Sign out of all accounts";
}

/// <summary>
/// Every account on this device, the one in use marked, and ways to add one or leave them all. Show it in a Flyout of the
/// account picture.
/// </summary>
public sealed partial class LiteAccountSwitcherBlock : UserControl
{
    public LiteAccountSwitcherBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            SelectedId ??= Words.Accounts.FirstOrDefault()?.Id;
            Accounts.SelectedItem = Words.Accounts.FirstOrDefault(account => account.Id == SelectedId);
        };
    }

    /// <summary>The person chose another account: <see cref="SelectedId"/> has it.</summary>
    public event EventHandler? SelectionChanged;
    public event EventHandler? AddClick;
    public event EventHandler? SignOutClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAccountSwitcherWords Words { get; set; } = new();

    /// <summary>The account in use, the first one at the start. Set it before the block is shown.</summary>
    public string? SelectedId { get; set; }

    private void OnSelect(object sender, SelectionChangedEventArgs e)
    {
        if (Accounts.SelectedItem is not LiteAccount account || account.Id == SelectedId) return;
        SelectedId = account.Id;
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSignedOutLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.SignedOut;

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);

    private void OnSignOut(object sender, RoutedEventArgs e) => SignOutClick?.Invoke(this, EventArgs.Empty);
}
