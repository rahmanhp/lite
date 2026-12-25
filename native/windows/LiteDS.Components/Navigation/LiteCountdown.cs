using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The parts of the time that <see cref="LiteCountdown"/> shows.</summary>
[Flags]
public enum LiteCountdownUnits
{
    /// <summary>Seconds.</summary>
    Seconds = 1,

    /// <summary>Minutes.</summary>
    Minutes = 2,

    /// <summary>Hours.</summary>
    Hours = 4,

    /// <summary>Days.</summary>
    Days = 8,

    /// <summary>Days, hours, minutes and seconds.</summary>
    All = 15,
}

/// <summary>The time that is left until a moment. Narrator reads it when people ask, and says the end by itself.</summary>
public sealed partial class LiteCountdown : UserControl
{
    /// <summary>Identifies <see cref="End"/>.</summary>
    public static readonly DependencyProperty EndProperty = Property<LiteCountdown, DateTimeOffset>(nameof(End), default(DateTimeOffset), c => c.Restart());

    /// <summary>Identifies <see cref="Units"/>.</summary>
    public static readonly DependencyProperty UnitsProperty = Property<LiteCountdown, LiteCountdownUnits>(nameof(Units), LiteCountdownUnits.All, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsInline"/>.</summary>
    public static readonly DependencyProperty IsInlineProperty = Property<LiteCountdown, bool>(nameof(IsInline), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="EndedText"/>.</summary>
    public static readonly DependencyProperty EndedTextProperty = Property<LiteCountdown, string>(nameof(EndedText), "", c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly DispatcherTimer _timer = new();
    private List<TextBlock> _numbers = [], _names = [];
    private TextBlock? _clock;
    private bool _hasEnded, _isDrawnEnded;

    /// <summary>Creates it without a moment.</summary>
    public LiteCountdown()
    {
        _timer.Tick += (_, _) => Tick();
        Loaded += (_, _) => Tick();
        Unloaded += (_, _) => _timer.Stop();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The time is up. It comes once for every <see cref="End"/>.</summary>
    public event EventHandler? Ended;

    /// <summary>The moment.</summary>
    public DateTimeOffset End { get => (DateTimeOffset)GetValue(EndProperty); set => SetValue(EndProperty, value); }

    /// <summary>What to show. The largest one takes the rest, so without days the hours go past 24.</summary>
    public LiteCountdownUnits Units { get => (LiteCountdownUnits)GetValue(UnitsProperty); set => SetValue(UnitsProperty, value); }

    /// <summary>Shows "2:14:09" in one line, in place of boxes.</summary>
    public bool IsInline { get => (bool)GetValue(IsInlineProperty); set => SetValue(IsInlineProperty, value); }

    /// <summary>What it says at the end. Without it, "Time is up".</summary>
    public string EndedText { get => (string)GetValue(EndedTextProperty); set => SetValue(EndedTextProperty, value); }

    internal static int Left(DateTimeOffset end, DateTimeOffset now) => Math.Max(0, (int)Math.Ceiling((end - now).TotalSeconds));

    /// <summary>The numbers for the units, from days to seconds. The first unit takes the rest.</summary>
    internal static List<(LiteCountdownUnits Unit, int Value)> Values(int left, LiteCountdownUnits units)
    {
        var values = new List<(LiteCountdownUnits, int)>();
        foreach (var (unit, seconds) in new[] { (LiteCountdownUnits.Days, 86400), (LiteCountdownUnits.Hours, 3600), (LiteCountdownUnits.Minutes, 60), (LiteCountdownUnits.Seconds, 1) })
        {
            if (!units.HasFlag(unit)) continue;
            values.Add((unit, left / seconds));
            left %= seconds;
        }
        return values;
    }

    private static string UnitName(LiteCountdownUnits unit, int count) => unit switch
    {
        LiteCountdownUnits.Days => NavigationKit.Words.Days(count),
        LiteCountdownUnits.Hours => NavigationKit.Words.Hours(count),
        LiteCountdownUnits.Minutes => NavigationKit.Words.Minutes(count),
        _ => NavigationKit.Words.Seconds(count),
    };

    private void Restart()
    {
        _hasEnded = false;
        _kit.Changed();
        if (IsLoaded) Tick();
    }

    private void Update()
    {
        _numbers = [];
        _names = [];
        _clock = null;
        int left = Left(End, DateTimeOffset.Now);
        _isDrawnEnded = left == 0;
        if (left == 0)
        {
            Content = _kit.Text(EndedText.Length > 0 ? EndedText : NavigationKit.Words.TimeIsUp, "ChatStrong");
        }
        else if (IsInline)
        {
            _clock = _kit.Text("");
            Typography.SetNumeralAlignment(_clock, FontNumeralAlignment.Tabular);
            Content = _clock;
        }
        else
        {
            var boxes = Kit.Row(8);
            foreach (var _ in Values(left, Units))
            {
                var number = _kit.Text("", "ChatStrong");
                (number.FontSize, number.LineHeight, number.HorizontalAlignment) = (24, 32, HorizontalAlignment.Center);
                Typography.SetNumeralAlignment(number, FontNumeralAlignment.Tabular);
                var name = _kit.Text("", "ChatCaption");
                name.HorizontalAlignment = HorizontalAlignment.Center;
                _numbers.Add(number);
                _names.Add(name);
                var box = _kit.Card(Kit.Column(0, number, name), 8);
                box.Width = 76;
                boxes.Children.Add(box);
            }
            Content = boxes;
        }
        Write(left);
    }

    private void Write(int left)
    {
        var values = Values(left, Units);
        if (_clock is not null) _clock.Text = string.Join(":", values.Select((item, i) => i == 0 && values.Count > 2 ? $"{item.Value}" : $"{item.Value:00}"));
        for (int i = 0; i < _numbers.Count && i < values.Count; i++)
        {
            _numbers[i].Text = values[i].Value.ToString("00", CultureInfo.CurrentCulture);
            _names[i].Text = UnitName(values[i].Unit, values[i].Value);
        }
        string spoken = left == 0 ? EndedText.Length > 0 ? EndedText : NavigationKit.Words.TimeIsUp : string.Join(" ", values.Select(item => $"{item.Value} {UnitName(item.Unit, item.Value)}"));
        AutomationProperties.SetName(this, spoken);
        if (Content is FrameworkElement shown) Kit.Say(shown, spoken);
    }

    private void Tick()
    {
        _timer.Stop();
        double rest = (End - DateTimeOffset.Now).TotalSeconds;
        int left = Left(End, DateTimeOffset.Now);
        if (left > 0)
        {
            if (_isDrawnEnded) _kit.Update();
            Write(left);
            // The next change of the number, so it moves together with the clock of the end.
            _timer.Interval = TimeSpan.FromSeconds(Math.Max(0.02, rest - Math.Floor(rest) + 0.01));
            _timer.Start();
            return;
        }
        if (!_isDrawnEnded) _kit.Update();
        if (_hasEnded || End == default) return;
        _hasEnded = true;
        this.Announce(EndedText.Length > 0 ? EndedText : NavigationKit.Words.TimeIsUp);
        Ended?.Invoke(this, EventArgs.Empty);
    }
}
