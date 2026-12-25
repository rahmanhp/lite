using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The settings of a workspace, in <see cref="LiteWorkspaceSettingsBlock"/>.</summary>
public sealed class LiteWorkspace
{
    public string Name { get; set; } = "";
    public string Address { get; set; } = "";

    /// <summary>One of the languages in <see cref="LiteWorkspaceSettingsWords"/>.</summary>
    public string Language { get; set; } = "";
}

/// <summary>The words of <see cref="LiteWorkspaceSettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteWorkspaceSettingsWords
{
    public string Heading { get; set; } = "Workspace";
    public string Text { get; set; } = "These settings apply to everyone in Lite Design.";
    public string Logo { get; set; } = "Change logo";
    public string LogoHint { get; set; } = "A square PNG or SVG works best.";
    public string Name { get; set; } = "Name";
    public string Address { get; set; } = "Address";
    public string AddressPrefix { get; set; } = "example.com/";
    public string AddressHint { get; set; } = "Old links stop working when you change it.";
    public string Language { get; set; } = "Default language";
    public IReadOnlyList<string> Languages { get; set; } = ["English", "Bahasa Indonesia"];
    public string Save { get; set; } = "Save changes";
    public string Delete { get; set; } = "Delete workspace";
    public string DeleteDetails { get; set; } = "Removes every project, file and member. You cannot undo this.";
    public string DeleteAction { get; set; } = "Delete…";
    public string Question { get; set; } = "Delete “Lite Design”?";
    public string QuestionText { get; set; } = "This removes 14 projects and access for 12 people. You cannot undo this.";
    public string Confirm { get; set; } = "Delete";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>Name, logo, address and language of a workspace, with deletion kept apart at the end.</summary>
public sealed partial class LiteWorkspaceSettingsBlock : UserControl
{
    private LiteWorkspace _workspace = new() { Name = "Lite Design", Address = "lite-design", Language = "English" };
    private bool _isReady;

    public LiteWorkspaceSettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? ChangeLogoClick;

    /// <summary>The person saves: <see cref="Workspace"/> has the new values.</summary>
    public event EventHandler? SaveClick;

    /// <summary>The person confirmed: delete the workspace.</summary>
    public event EventHandler? Deleted;

    /// <summary>Set it before the block is shown.</summary>
    public LiteWorkspaceSettingsWords Words { get; set; } = new();

    /// <summary>What is saved. The default is an example.</summary>
    public LiteWorkspace Workspace
    {
        get => _workspace;
        set
        {
            _workspace = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>Opens the question before the deletion. Enter cancels: the safe answer is the default one.</summary>
    public async Task AskAsync()
    {
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Words.Question,
            Content = new TextBlock { Text = Words.QuestionText, TextWrapping = TextWrapping.Wrap },
            PrimaryButtonText = Words.Confirm,
            CloseButtonText = Words.Cancel,
            DefaultButton = ContentDialogButton.Close,
        };
        if (await dialog.ShowAsync() == ContentDialogResult.Primary) Deleted?.Invoke(this, EventArgs.Empty);
    }

    private void Fill()
    {
        _isReady = false;
        Letter.Text = Workspace.Name.Length > 0 ? Workspace.Name[..1].ToUpperInvariant() : "";
        NameBox.Text = Workspace.Name;
        AddressBox.Text = Workspace.Address;
        LanguageBox.SelectedItem = Workspace.Language;
        _isReady = true;
        Update();
    }

    private void Update()
    {
        if (!_isReady) return;
        bool isChanged = NameBox.Text != Workspace.Name || AddressBox.Text != Workspace.Address
            || LanguageBox.SelectedItem as string != Workspace.Language;
        SaveButton.IsEnabled = isChanged && !string.IsNullOrWhiteSpace(NameBox.Text) && !string.IsNullOrWhiteSpace(AddressBox.Text);
    }

    private void OnChange(object sender, RoutedEventArgs e) => Update();

    private void OnLogo(object sender, RoutedEventArgs e) => ChangeLogoClick?.Invoke(this, EventArgs.Empty);

    private void OnSave(object sender, RoutedEventArgs e)
    {
        Workspace = new()
        {
            Name = NameBox.Text.Trim(),
            Address = AddressBox.Text.Trim(),
            Language = LanguageBox.SelectedItem as string ?? "",
        };
        SaveClick?.Invoke(this, EventArgs.Empty);
    }

    private async void OnDelete(object sender, RoutedEventArgs e) => await AskAsync();
}
