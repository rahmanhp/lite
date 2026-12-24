using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Where an answer comes from.</summary>
/// <param name="title">The title of the page or the name of the file.</param>
/// <param name="url">The page. It opens in the browser.</param>
/// <param name="address">What shows under the title. Without one, the address of the page.</param>
public sealed class LiteSource(string title, Uri? url = null, string? address = null)
{
    /// <summary>The title of the page or the name of the file.</summary>
    public string Title { get; } = title;

    /// <summary>The page. It opens in the browser.</summary>
    public Uri? Url { get; } = url;

    /// <summary>What shows under the title.</summary>
    public string? Address { get; } = address ?? ShortAddress(url);

    private static string? ShortAddress(Uri? url)
    {
        if (url is not { IsAbsoluteUri: true }) return null;
        string host = url.Host.StartsWith("www.", StringComparison.OrdinalIgnoreCase) ? url.Host[4..] : url.Host;
        return host + url.AbsolutePath.TrimEnd('/');
    }

    /// <summary>Opens the page. Sources come from a model, so only web pages open and never another app.</summary>
    internal void Open()
    {
        if (Url is { IsAbsoluteUri: true, Scheme: "https" or "http" }) _ = Launcher.LaunchUriAsync(Url);
    }
}

/// <summary>All sources of a reply under each other. <see cref="LiteSources"/> shows it in a flyout.</summary>
public sealed partial class LiteSourceList : UserControl
{
    private IReadOnlyList<LiteSource> _sources = [];

    /// <summary>Empty: set <see cref="Sources"/>.</summary>
    public LiteSourceList() => InitializeComponent();

    /// <summary>The person opens a source. Without a handler, its page opens in the browser.</summary>
    public event EventHandler<LiteSource>? SourceClick;

    /// <summary>The sources in the order of their numbers in the text.</summary>
    public IReadOnlyList<LiteSource> Sources
    {
        get => _sources;
        set
        {
            _sources = value;
            Rows.Children.Clear();
            for (int index = 0; index < value.Count; index++) Rows.Children.Add(Row(value[index], index));
        }
    }

    private Button Row(LiteSource source, int index)
    {
        var words = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
        words.Children.Add(new TextBlock { Text = source.Title, Style = this.Find("ChatText") });
        var address = new TextBlock { Style = this.Find("ChatCaption"), TextWrapping = TextWrapping.NoWrap, TextTrimming = TextTrimming.CharacterEllipsis };
        address.Show(source.Address);
        words.Children.Add(address);
        var number = new TextBlock { Text = $"{index + 1}", Style = this.Find("ChatCaption"), VerticalAlignment = VerticalAlignment.Center };

        var row = new Grid { ColumnSpacing = 12 };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition());
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.Children.Add(ChatLetter.Create(this, source.Title, index, 28));
        Grid.SetColumn(words, 1);
        row.Children.Add(words);
        Grid.SetColumn(number, 2);
        row.Children.Add(number);

        var button = new Button { Content = row, Style = this.Find("ChatRowButton") };
        AutomationProperties.SetName(button, Labels.Source(index + 1, source.Title));
        AutomationProperties.SetHelpText(button, source.Address ?? "");
        button.Click += (_, _) =>
        {
            if (SourceClick is { } handler) handler(this, source);
            else source.Open();
        };
        return button;
    }
}
