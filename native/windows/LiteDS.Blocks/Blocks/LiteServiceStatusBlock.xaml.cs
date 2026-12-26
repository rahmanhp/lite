using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How a <see cref="LiteService"/> works.</summary>
public enum LiteServiceState
{
    Works,
    Slow,
    Down,
}

/// <summary>A service in <see cref="LiteServiceStatusBlock"/>.</summary>
/// <param name="Name">What people call it.</param>
/// <param name="State">How it works now.</param>
/// <param name="Uptime">The share of the last 30 days, as text.</param>
public sealed record LiteService(string Name, LiteServiceState State, string Uptime)
{
    /// <summary>The days that were not good, counted back from today, which is 0.</summary>
    public IReadOnlyDictionary<int, LiteServiceState> Days { get; init; } = new Dictionary<int, LiteServiceState>();
}

/// <summary>The words of <see cref="LiteServiceStatusBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteServiceStatusWords
{
    public string Heading { get; set; } = "One service is slow";
    public string Lead { get; set; } = "Everything else works as it should. Checked one minute ago.";
    public string Follow { get; set; } = "Tell me when it is fixed";
    public string Following { get; set; } = "We will tell you";
    public string Works { get; set; } = "Works";
    public string Slow { get; set; } = "Slow";
    public string Down { get; set; } = "Down";
    public string Days { get; set; } = "Last 30 days";
    public string Today { get; set; } = "Today";

    /// <summary>{0} is the share of the time.</summary>
    public string Uptime { get; set; } = "{0} up";

    /// <summary>What Narrator reads for the row of days. {0} days were slow, {1} had an outage.</summary>
    public string Summary { get; set; } = "Last 30 days: {0} slow, {1} with an outage";
    public string Incident { get; set; } = "Uploads take longer than usual";
    public string Now { get; set; } = "Being fixed";

    /// <summary>The time and the text of each update, the newest first.</summary>
    public IReadOnlyList<LiteKeyValue> Updates { get; set; } =
    [
        new("10:42", "We found the cause and are adding servers. Uploads are getting faster."),
        new("10:15", "Files over 50 MB can take several minutes. Nothing gets lost."),
        new("10:02", "We see slow uploads and are looking into it."),
    ];
}

/// <summary>Is it down, or is it me? The answer first, then the open problem with its updates, then every service.</summary>
public sealed partial class LiteServiceStatusBlock : UserControl
{
    private const int DaysShown = 30;
    private IReadOnlyList<LiteService> _services =
    [
        new("Website", LiteServiceState.Works, "100%"),
        new("Sign-in", LiteServiceState.Works, "99.98%") { Days = new Dictionary<int, LiteServiceState> { [17] = LiteServiceState.Slow } },
        new("File uploads", LiteServiceState.Slow, "99.41%")
        {
            Days = new Dictionary<int, LiteServiceState>
            {
                [0] = LiteServiceState.Slow,
                [9] = LiteServiceState.Down,
                [10] = LiteServiceState.Slow,
            },
        },
        new("Email", LiteServiceState.Works, "99.95%") { Days = new Dictionary<int, LiteServiceState> { [22] = LiteServiceState.Slow } },
    ];
    private bool _isFollowing;

    public LiteServiceStatusBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>People want a message when the problem is fixed, or no longer do. <see cref="IsFollowing"/> says which.</summary>
    public event EventHandler? FollowingChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteServiceStatusWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteService> Services
    {
        get => _services;
        set
        {
            _services = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>People get a message when the problem is fixed.</summary>
    public bool IsFollowing
    {
        get => _isFollowing;
        set
        {
            _isFollowing = value;
            if (IsLoaded) ShowFollowing();
        }
    }

    private void Fill()
    {
        List.Children.Clear();
        foreach (var service in Services) List.Children.Add(Row(service));
        ShowFollowing();
    }

    private void ShowFollowing()
    {
        Follow.IsChecked = IsFollowing;
        Follow.Content = IsFollowing ? Words.Following : Words.Follow;
    }

    private StackPanel Row(LiteService service)
    {
        var state = new LiteStatusIndicator
        {
            HorizontalAlignment = HorizontalAlignment.Right,
            IsSmall = true,
            Pulses = service.State != LiteServiceState.Works,
            Text = service.State switch
            {
                LiteServiceState.Works => Words.Works,
                LiteServiceState.Slow => Words.Slow,
                _ => Words.Down,
            },
            Tone = service.State switch
            {
                LiteServiceState.Works => LiteDataTone.Green,
                LiteServiceState.Slow => LiteDataTone.Amber,
                _ => LiteDataTone.Red,
            },
        };
        var top = new Grid { Children = { new TextBlock { Style = (Style)Resources["Part"], Text = service.Name }, state } };

        var days = new Grid { Height = 32, ColumnSpacing = 2 };
        for (int day = DaysShown - 1; day >= 0; day--)
        {
            var bar = new Border { Style = (Style)Resources[$"{service.Days.GetValueOrDefault(day)}Day"] };
            Grid.SetColumn(bar, days.ColumnDefinitions.Count);
            days.ColumnDefinitions.Add(new ColumnDefinition());
            days.Children.Add(bar);
        }

        var first = Caption(Words.Days, HorizontalAlignment.Left);
        AutomationProperties.SetName(first, string.Format(Words.Summary, Count(LiteServiceState.Slow), Count(LiteServiceState.Down)));
        var under = new Grid
        {
            Children =
            {
                first,
                Caption(string.Format(Words.Uptime, service.Uptime), HorizontalAlignment.Center),
                Caption(Words.Today, HorizontalAlignment.Right),
            },
        };
        return new StackPanel { Spacing = 8, Children = { top, days, under } };

        int Count(LiteServiceState state) => service.Days.Values.Count(day => day == state);
    }

    private TextBlock Caption(string words, HorizontalAlignment side) =>
        new() { HorizontalAlignment = side, Style = (Style)Resources["Details"], Text = words };

    private void OnFollow(object sender, RoutedEventArgs e)
    {
        IsFollowing = !IsFollowing;
        FollowingChanged?.Invoke(this, EventArgs.Empty);
    }
}
