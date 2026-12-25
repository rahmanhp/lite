using System;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Big number keys for a PIN or an amount, for a touch screen. The keys of the keyboard work too.</summary>
public sealed partial class LiteKeypad : UserControl
{
    /// <summary>Identifies <see cref="Value"/>.</summary>
    public static readonly DependencyProperty ValueProperty = Property<LiteKeypad, string>(nameof(Value), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Length"/>.</summary>
    public static readonly DependencyProperty LengthProperty = Property<LiteKeypad, int>(nameof(Length), 0, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsInvalid"/>.</summary>
    public static readonly DependencyProperty IsInvalidProperty = Property<LiteKeypad, bool>(nameof(IsInvalid), false, c => c.OnInvalidChanged());

    /// <summary>Identifies <see cref="IsDecimal"/>.</summary>
    public static readonly DependencyProperty IsDecimalProperty = Property<LiteKeypad, bool>(nameof(IsDecimal), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ExtraKey"/>.</summary>
    public static readonly DependencyProperty ExtraKeyProperty = Property<LiteKeypad, FrameworkElement>(nameof(ExtraKey), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly TranslateTransform _shake = new();
    private readonly Border _dots = new() { HorizontalAlignment = HorizontalAlignment.Center };

    /// <summary>Creates it without digits.</summary>
    public LiteKeypad()
    {
        MaxWidth = 300;
        _dots.RenderTransform = _shake;
        _kit = new Kit(this, Update);
        KeyDown += (_, e) => e.Handled = Use(e.Key);
        _kit.Update();
    }

    /// <summary>The person pressed a key. <see cref="Value"/> has the new text.</summary>
    public event EventHandler? ValueChanged;

    /// <summary>The last digit of a code is in.</summary>
    public event EventHandler<string>? Completed;

    /// <summary>The digits, with a dot in an amount.</summary>
    public string Value { get => (string)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }

    /// <summary>Digits in a code. Shows a dot for each one and stops there. With 0, any number can be typed.</summary>
    public int Length { get => (int)GetValue(LengthProperty); set => SetValue(LengthProperty, value); }

    /// <summary>The code was wrong: the dots turn red and shake. Empty <see cref="Value"/> to try again.</summary>
    public bool IsInvalid { get => (bool)GetValue(IsInvalidProperty); set => SetValue(IsInvalidProperty, value); }

    /// <summary>Adds a decimal point in the free corner, for amounts.</summary>
    public bool IsDecimal { get => (bool)GetValue(IsDecimalProperty); set => SetValue(IsDecimalProperty, value); }

    /// <summary>Your own key in the free corner, such as a button for Windows Hello.</summary>
    public FrameworkElement? ExtraKey { get => (FrameworkElement?)GetValue(ExtraKeyProperty); set => SetValue(ExtraKeyProperty, value); }

    private bool Use(VirtualKey key)
    {
        int digit = key switch
        {
            >= VirtualKey.Number0 and <= VirtualKey.Number9 => key - VirtualKey.Number0,
            >= VirtualKey.NumberPad0 and <= VirtualKey.NumberPad9 => key - VirtualKey.NumberPad0,
            _ => -1,
        };
        if (digit >= 0) Add(digit.ToString(CultureInfo.InvariantCulture));
        else if (key == VirtualKey.Back && Value.Length > 0) Delete();
        else if (key == VirtualKey.Decimal && IsDecimal) Add(".");
        else return false;
        return true;
    }

    private void Add(string key)
    {
        if (InputRules.AddingKey(key, Value, Length) is not { } next) return;
        Value = next;
        ValueChanged?.Invoke(this, EventArgs.Empty);
        if (Length == 0) return;
        this.Announce(LiteInputLabels.Current.DigitsEntered(next.Length, Length));
        if (next.Length == Length) Completed?.Invoke(this, next);
    }

    private void Delete()
    {
        Value = Value[..^1];
        ValueChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnInvalidChanged()
    {
        _kit.Changed();
        if (!IsInvalid || !Kit.Moves || !IsLoaded) return;
        var frames = new DoubleAnimationUsingKeyFrames();
        double[] places = [0, 8, -8, 6, -6, 3, 0];
        for (int i = 0; i < places.Length; i++) frames.KeyFrames.Add(new LinearDoubleKeyFrame { KeyTime = TimeSpan.FromMilliseconds(i * 60), Value = places[i] });
        Storyboard.SetTarget(frames, _shake);
        Storyboard.SetTargetProperty(frames, "X");
        new Storyboard { Children = { frames } }.Begin();
    }

    private void Update()
    {
        var words = LiteInputLabels.Current;
        _dots.Visibility = Shown(Length > 0);
        string tone = IsInvalid ? "LiteDanger" : "LitePrimary";
        _dots.Child = Kit.Say(Kit.Row(14, [.. Enumerable.Range(0, Length).Select(i => new Ellipse
        {
            Width = 14,
            Height = 14,
            StrokeThickness = 2,
            Stroke = _kit.Brush(i < Value.Length || IsInvalid ? tone : "LiteLineStrong"),
            Fill = i < Value.Length ? _kit.Brush(tone) : null,
        })]), words.DigitsEntered(Value.Length, Length));

        var keys = new Grid { ColumnSpacing = 12, RowSpacing = 12 };
        for (int i = 0; i < 4; i++)
        {
            if (i < 3) keys.ColumnDefinitions.Add(new ColumnDefinition());
            keys.RowDefinitions.Add(new RowDefinition { Height = new GridLength(56) });
        }
        for (int digit = 1; digit < 10; digit++) Put(Digit(digit.ToString(CultureInfo.InvariantCulture)), (digit - 1) / 3, (digit - 1) % 3);
        if (IsDecimal) Put(Key(CultureInfo.CurrentCulture.NumberFormat.NumberDecimalSeparator, words.DecimalPoint, () => Add(".")), 3, 0);
        else if (ExtraKey is not null) Put(_kit.Host(ExtraKey), 3, 0);
        Put(Digit("0"), 3, 1);
        var delete = Key("", words.Delete, Delete);
        delete.Content = new FontIcon { Glyph = "\uE750", FontSize = 20 };
        delete.IsEnabled = Value.Length > 0;
        Put(delete, 3, 2);
        // The dots stay the same element, so they can shake.
        Content = Kit.Column(24, _kit.Host(_dots), keys);

        void Put(FrameworkElement key, int row, int column)
        {
            Grid.SetRow(key, row);
            Grid.SetColumn(key, column);
            keys.Children.Add(key);
        }
    }

    private Button Digit(string digit) => Key(digit, digit, () => Add(digit));

    private Button Key(string text, string name, Action click)
    {
        var button = _kit.Button(text, click);
        button.HorizontalAlignment = HorizontalAlignment.Stretch;
        button.VerticalAlignment = VerticalAlignment.Stretch;
        button.CornerRadius = new CornerRadius(8);
        button.FontSize = 22;
        Microsoft.UI.Xaml.Automation.AutomationProperties.SetName(button, name);
        return button;
    }
}
