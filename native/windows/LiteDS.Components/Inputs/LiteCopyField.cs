using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Text people take somewhere else, such as a link or an API key, with a button to copy it.</summary>
public sealed partial class LiteCopyField : LiteInputField
{
    /// <summary>Identifies <see cref="Value"/>.</summary>
    public static readonly DependencyProperty ValueProperty = Property<LiteCopyField, string>(nameof(Value), "", c => c.Parts.Changed());

    /// <summary>Identifies <see cref="IsSecret"/>.</summary>
    public static readonly DependencyProperty IsSecretProperty = Property<LiteCopyField, bool>(nameof(IsSecret), false, c => c.Parts.Changed());

    private readonly TextBox _box = new() { IsReadOnly = true, FontFamily = new FontFamily("Cascadia Mono, Consolas") };
    private readonly Border _buttons = new();
    private bool _isShown;

    /// <summary>Creates it without text.</summary>
    public LiteCopyField() => Start(Kit.Columns("*,Auto", 4, _box, _buttons));

    /// <summary>The text to copy.</summary>
    public string Value { get => (string)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }

    /// <summary>Hides the text behind dots, with a button to show it. Copy still copies the real text.</summary>
    public bool IsSecret { get => (bool)GetValue(IsSecretProperty); set => SetValue(IsSecretProperty, value); }

    private protected override void Refresh()
    {
        Mark(_box);
        bool isHidden = IsSecret && !_isShown;
        _box.Text = isHidden ? new string('•', Math.Min(Value.Length, 24)) : Value;
        var show = IsSecret ? Parts.IconButton(isHidden ? "\uE7B3" : "\uED1A", isHidden ? Words.Show : Words.Hide, () =>
        {
            _isShown = !_isShown;
            Parts.Update();
        }) : null;
        _buttons.Child = Kit.Row(0, show, Parts.Copy(() => Value));
    }
}
