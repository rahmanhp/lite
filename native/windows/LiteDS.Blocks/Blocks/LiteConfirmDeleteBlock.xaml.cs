using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One project in <see cref="LiteConfirmDeleteBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Its name; the dialog says it too.</param>
/// <param name="details">A short line about it.</param>
public sealed class LiteProjectItem(string id, string name, string details)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
}

/// <summary>The words of <see cref="LiteConfirmDeleteBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteConfirmDeleteWords
{
    public IReadOnlyList<LiteProjectItem> Projects { get; set; } =
    [
        new("website", "Website redesign", "12 notes"),
        new("app", "Mobile app", "8 notes"),
        new("brand", "Brand refresh", "3 notes"),
    ];

    /// <summary>{0} is the name of the project.</summary>
    public string DeleteRow { get; set; } = "Delete {0}";

    /// <summary>{0} is the name of the project.</summary>
    public string Question { get; set; } = "Delete “{0}”?";
    public string Text { get; set; } = "Its notes and files will be deleted. You can’t undo this.";
    public string Delete { get; set; } = "Delete";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>A dialog that asks before something that cannot be undone. The title names the thing, and the button says what it does.</summary>
public sealed partial class LiteConfirmDeleteBlock : UserControl
{
    public LiteConfirmDeleteBlock() => InitializeComponent();

    /// <summary>The person confirmed: delete the project with this id.</summary>
    public event EventHandler<string>? Deleted;

    /// <summary>Set it before the block is shown.</summary>
    public LiteConfirmDeleteWords Words { get; set; } = new();

    /// <summary>Opens the dialog for one project. Enter cancels: the safe answer is the default one.</summary>
    public async Task AskAsync(LiteProjectItem project)
    {
        var dialog = CreateDialog(project);
        if (await dialog.ShowAsync() == ContentDialogResult.Primary) Deleted?.Invoke(this, project.Id);
    }

    internal ContentDialog CreateDialog(LiteProjectItem project) => new()
    {
        XamlRoot = XamlRoot,
        RequestedTheme = ActualTheme,
        Title = string.Format(Words.Question, project.Name),
        Content = new TextBlock { Text = Words.Text, TextWrapping = TextWrapping.Wrap },
        PrimaryButtonText = Words.Delete,
        CloseButtonText = Words.Cancel,
        DefaultButton = ContentDialogButton.Close,
    };

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteProjectItem project) return;
        string name = string.Format(Words.DeleteRow, project.Name);
        AutomationProperties.SetName(sender, name);
        ToolTipService.SetToolTip(sender, name);
    }

    private async void OnDelete(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteProjectItem project) await AskAsync(project);
    }
}
