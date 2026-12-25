using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What a key of <see cref="LiteApiKeysBlock"/> may do.</summary>
public enum LiteKeyAccess
{
    Read,
    Write,
}

/// <summary>A key for other software, in <see cref="LiteApiKeysBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Where people use it.</param>
/// <param name="end">The last characters of the key; the rest is never shown again.</param>
/// <param name="access">What it may do.</param>
/// <param name="used">When it was used, such as Used last night.</param>
public sealed class LiteApiKey(string id, string name, string end, LiteKeyAccess access, string used)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string End { get; } = end;
    public LiteKeyAccess Access { get; } = access;
    public string Used { get; } = used;

    /// <summary>The line under the name.</summary>
    public string Details => $"…{End} · {Used}";
}

/// <summary>A key that was just made. Its secret is shown only once.</summary>
public sealed class LiteNewApiKey(string name, string secret)
{
    public string Name { get; } = name;
    public string Secret { get; } = secret;
}

/// <summary>The key that <see cref="LiteApiKeysBlock"/> asks for.</summary>
public sealed class LiteApiKeyEventArgs(string name, LiteKeyAccess access) : EventArgs
{
    public string Name { get; } = name;
    public LiteKeyAccess Access { get; } = access;
}

/// <summary>The words of <see cref="LiteApiKeysBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteApiKeysWords
{
    public string Heading { get; set; } = "API keys";
    public string Lead { get; set; } = "A key lets other software work with your account. Use a separate one for each place.";
    public string Create { get; set; } = "Create key";
    public string Name { get; set; } = "Name";
    public string NamePlaceholder { get; set; } = "Where you will use it, such as Website";
    public string Access { get; set; } = "Access";
    public string Read { get; set; } = "Read only";
    public string Write { get; set; } = "Read and write";
    public string Save { get; set; } = "Create";
    public string Cancel { get; set; } = "Cancel";

    /// <summary>{0} is the name of the key.</summary>
    public string Ready { get; set; } = "{0} is ready";
    public string Once { get; set; } = "Copy the key now. For your safety it is shown only this time.";
    public string Key { get; set; } = "New key";
    public string Done { get; set; } = "I have copied it";
    public string Remove { get; set; } = "Remove";

    /// <summary>{0} is the name of the key.</summary>
    public string RemoveName { get; set; } = "Remove {0}";

    /// <summary>{0} is the name of the key.</summary>
    public string Ask { get; set; } = "Remove {0}?";
    public string AskText { get; set; } = "Software that uses this key stops working at once. This cannot be undone.";
    public string Keep { get; set; } = "Keep it";
    public string Empty { get; set; } = "You have no keys yet.";
}

/// <summary>Keys for other software: create one, copy it the one time it is shown, and remove the ones nobody uses.</summary>
public sealed partial class LiteApiKeysBlock : UserControl
{
    private IReadOnlyList<LiteApiKey> _keys =
    [
        new("website", "Website", "4kQd", LiteKeyAccess.Read, "Used 5 minutes ago"),
        new("backup", "Nightly backup", "p0Wz", LiteKeyAccess.Write, "Used last night"),
        new("old", "Old mobile app", "9hTs", LiteKeyAccess.Write, "Last used 14 August"),
    ];
    private LiteNewApiKey? _newKey;

    public LiteApiKeysBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            AccessBox.ItemsSource = new[] { Words.Read, Words.Write };
            AccessBox.SelectedIndex = 0;
            Update();
        };
    }

    /// <summary>The person asks for a key. Make it on your server, add it to <see cref="Keys"/> and set <see cref="NewKey"/>.</summary>
    public event EventHandler<LiteApiKeyEventArgs>? CreateClick;

    /// <summary>The person confirmed: remove the key with this id. It is already gone from <see cref="Keys"/>.</summary>
    public event EventHandler<string>? Removed;

    /// <summary>Set it before the block is shown.</summary>
    public LiteApiKeysWords Words { get; set; } = new();

    /// <summary>The keys, the newest first. The defaults are an example.</summary>
    public IReadOnlyList<LiteApiKey> Keys
    {
        get => _keys;
        set
        {
            _keys = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The key that was just made. The block sets it to null when people have copied it.</summary>
    public LiteNewApiKey? NewKey
    {
        get => _newKey;
        set
        {
            _newKey = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>Asks before a key is removed. Enter keeps it: the safe answer is the default one.</summary>
    public async Task AskAsync(LiteApiKey key)
    {
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = string.Format(Words.Ask, key.Name),
            Content = new TextBlock { Text = Words.AskText, TextWrapping = TextWrapping.Wrap },
            PrimaryButtonText = Words.Remove,
            CloseButtonText = Words.Keep,
            DefaultButton = ContentDialogButton.Close,
        };
        if (await dialog.ShowAsync() != ContentDialogResult.Primary) return;
        Keys = [.. Keys.Where(other => other.Id != key.Id)];
        Removed?.Invoke(this, key.Id);
    }

    private void Update()
    {
        List.ItemsSource = Keys.ToList();
        Nothing.Visibility = Keys.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        Ready.Visibility = NewKey is null ? Visibility.Collapsed : Visibility.Visible;
        ReadyText.Text = string.Format(Words.Ready, NewKey?.Name);
        Secret.Value = NewKey?.Secret ?? "";
    }

    private void ShowForm(bool isOpen)
    {
        Form.Visibility = isOpen ? Visibility.Visible : Visibility.Collapsed;
        CreateButton.IsEnabled = !isOpen;
        NameBox.Text = "";
        AccessBox.SelectedIndex = 0;
        if (isOpen) NameBox.Focus(FocusState.Programmatic);
    }

    private void OnCreate(object sender, RoutedEventArgs e)
    {
        NewKey = null;
        ShowForm(true);
    }

    private void OnText(object sender, TextChangedEventArgs e) => SaveButton.IsEnabled = NameBox.Text.Trim().Length > 0;

    private void OnCancel(object sender, RoutedEventArgs e) => ShowForm(false);

    private void OnSave(object sender, RoutedEventArgs e)
    {
        var access = AccessBox.SelectedIndex == 0 ? LiteKeyAccess.Read : LiteKeyAccess.Write;
        var asked = new LiteApiKeyEventArgs(NameBox.Text.Trim(), access);
        ShowForm(false);
        CreateClick?.Invoke(this, asked);
    }

    private void OnCopied(object sender, RoutedEventArgs e) => NewKey = null;

    private void OnAccessLoaded(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        if (text.DataContext is LiteApiKey key) text.Text = key.Access == LiteKeyAccess.Read ? Words.Read : Words.Write;
    }

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteApiKey key) return;
        ((Button)sender).Content = Words.Remove;
        AutomationProperties.SetName(sender, string.Format(Words.RemoveName, key.Name));
    }

    private async void OnRemove(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteApiKey key) await AskAsync(key);
    }
}
