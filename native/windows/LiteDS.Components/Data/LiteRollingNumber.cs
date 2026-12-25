using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A number whose digits roll to the new value. It takes its size and weight from <c>FontSize</c> and <c>FontWeight</c>, and
/// has the digits as wide as each other, so the number does not jump.
/// </summary>
public sealed partial class LiteRollingNumber : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteRollingNumber, string>(nameof(Text), "", c => c.Roll());

    private readonly Kit _kit;
    private readonly StackPanel _row = new() { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Left };
    private string _shown = "";

    /// <summary>Creates an empty number.</summary>
    public LiteRollingNumber()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The number as people read it: "$1,280".</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    private void Update()
    {
        _shown = Text;
        _row.Children.Clear();
        foreach (char sign in Text) _row.Children.Add(new Grid { Children = { Sign(sign) } });
        Content = _row;
        AutomationProperties.SetName(this, Text);
    }

    private TextBlock Sign(char sign)
    {
        var text = new TextBlock { Text = sign.ToString(), RenderTransform = new TranslateTransform() };
        Typography.SetNumeralAlignment(text, FontNumeralAlignment.Tabular);
        AutomationProperties.SetAccessibilityView(text, AccessibilityView.Raw);
        return text;
    }

    private void Roll()
    {
        if (_shown.Length != Text.Length || !Kit.Moves || _row.ActualHeight == 0)
        {
            _kit.Changed();
            return;
        }
        double height = _row.ActualHeight;
        for (int i = 0; i < Text.Length; i++)
        {
            if (_shown[i] == Text[i]) continue;
            var cell = (Grid)_row.Children[i];
            // Larger digits come from below, smaller ones from above.
            double from = Text[i] > _shown[i] ? height : -height;
            cell.Clip = new RectangleGeometry { Rect = new Rect(0, 0, 200, height) };
            while (cell.Children.Count > 1) cell.Children.RemoveAt(0);
            var old = (TextBlock)cell.Children[0];
            var next = Sign(Text[i]);
            ((TranslateTransform)next.RenderTransform).Y = from;
            cell.Children.Add(next);
            DataKit.Glide(old.RenderTransform, "Y", -from, 350, () => cell.Children.Remove(old));
            DataKit.Glide(next.RenderTransform, "Y", 0, 350);
        }
        _shown = Text;
        AutomationProperties.SetName(this, Text);
    }
}
