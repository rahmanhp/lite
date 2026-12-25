using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Something a new password needs.</summary>
/// <param name="Label">What people read, such as "At least 8 characters".</param>
/// <param name="Test">True when the password has it.</param>
public sealed record LitePasswordRule(string Label, Func<string, bool> Test);

/// <summary>
/// A field for a new password: a PasswordBox with a strength bar and a list of what it needs, which ticks off while people
/// type. To sign in, a PasswordBox alone is enough.
/// </summary>
public sealed partial class LitePasswordInput : LiteInputField
{
    /// <summary>Identifies <see cref="Password"/>.</summary>
    public static readonly DependencyProperty PasswordProperty = Property<LitePasswordInput, string>(nameof(Password), "", c => c.OnPasswordChanged());

    /// <summary>Identifies <see cref="Rules"/>.</summary>
    public static readonly DependencyProperty RulesProperty = Property<LitePasswordInput, IReadOnlyList<LitePasswordRule>>(nameof(Rules), [], c => c.Parts.Changed());

    private static readonly string[] Tones = ["LiteDangerSolid", "LiteWarning", "LitePrimary", "LiteSuccess"];

    private readonly PasswordBox _box = new();
    private readonly Border _checks = new();

    /// <summary>Creates an empty field.</summary>
    public LitePasswordInput()
    {
        _box.PasswordChanged += (_, _) => Password = _box.Password;
        Start(_box, _checks);
    }

    /// <summary>The person typed. <see cref="Password"/> has the new text.</summary>
    public event EventHandler? PasswordChanged;

    /// <summary>What is in the field.</summary>
    public string Password { get => (string)GetValue(PasswordProperty); set => SetValue(PasswordProperty, value); }

    /// <summary>What the password needs.</summary>
    public IReadOnlyList<LitePasswordRule> Rules { get => (IReadOnlyList<LitePasswordRule>)GetValue(RulesProperty); set => SetValue(RulesProperty, value); }

    /// <summary>True when the password has everything it needs.</summary>
    public bool IsStrong => Rules.All(rule => rule.Test(Password));

    private void OnPasswordChanged()
    {
        if (_box.Password != Password) _box.Password = Password;
        Parts.Changed();
        PasswordChanged?.Invoke(this, EventArgs.Empty);
    }

    private protected override void Refresh()
    {
        Mark(_box);
        _box.PlaceholderText = PlaceholderText;
        _checks.Visibility = Shown(Rules.Count > 0);
        if (Rules.Count == 0) return;
        var met = Rules.Select(rule => rule.Test(Password)).ToList();
        int bars = InputRules.Bars(met.Count(isMet => isMet), met.Count, Password.Length == 0);
        string level = bars > 0 && bars <= Words.StrengthLevels.Count ? Words.StrengthLevels[bars - 1] : "";
        var meter = Kit.Columns("*,*,*,*,Auto", 4,
        [
            .. Enumerable.Range(0, 4).Select(i => new Border
            {
                Height = 4,
                CornerRadius = new CornerRadius(2),
                Background = Parts.Brush(i < bars ? Tones[bars - 1] : "LiteLine"),
                VerticalAlignment = VerticalAlignment.Center,
            }),
            new Border { MinWidth = 60, Padding = new Thickness(8, 0, 0, 0), Child = Parts.Text(level, "ChatCaption") },
        ]);
        var list = Kit.Column(8, Kit.Say(meter, Kit.Join(Words.Strength, level)));
        list.Margin = new Thickness(0, 4, 0, 0);
        for (int i = 0; i < Rules.Count; i++)
        {
            var row = Kit.Columns("16,*", 8, Parts.Icon(met[i] ? Kit.Check : "\uEA3A", met[i] ? "LiteSuccess" : "LiteFgMuted", 12), Parts.Text(Rules[i].Label, "ChatCaption", met[i] ? "LiteFg" : null));
            list.Children.Add(Kit.Say(row, Kit.Join(Rules[i].Label, met[i] ? Words.Met : Words.NotMet)));
        }
        _checks.Child = list;
        AutomationProperties.SetItemStatus(_box, level);
    }
}
