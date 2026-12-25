using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net;
using System.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>The signature as an SVG of 600 by 200.</summary>
internal static class SignatureSvg
{
    public const double Width = 600, Height = 200;
    private const string Open = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 200\">";

    public static Point Middle(Point first, Point second) => new((first.X + second.X) / 2, (first.Y + second.Y) / 2);

    /// <summary>A long name gets smaller letters.</summary>
    public static double FontSize(string name) => Math.Min(72, 1000d / Math.Max(name.Length, 1));

    /// <summary>A smooth line through the points: each one bends the curve to the middle of the next.</summary>
    public static string? From(IReadOnlyList<IReadOnlyList<Point>> lines)
    {
        if (lines.Count == 0) return null;
        var svg = new StringBuilder(Open + "<g fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\">");
        foreach (var points in lines)
        {
            svg.Append($"<path d=\"M{Text(points[0])}");
            // A dot, as on an i, is a line with no length and round ends.
            if (points.Count == 1) svg.Append("h.1");
            else
            {
                for (int i = 1; i < points.Count - 1; i++) svg.Append($"Q{Text(points[i])} {Text(Middle(points[i], points[i + 1]))}");
                svg.Append('L').Append(Text(points[^1]));
            }
            svg.Append("\"/>");
        }
        return svg.Append("</g></svg>").ToString();
    }

    public static string? From(string name)
    {
        string text = name.Trim();
        return text.Length == 0 ? null : string.Create(CultureInfo.InvariantCulture,
            $"{Open}<text x=\"300\" y=\"115\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-size=\"{FontSize(text):0.#}\" font-family=\"cursive\">{WebUtility.HtmlEncode(text)}</text></svg>");
    }

    private static string Text(Point point) => string.Create(CultureInfo.InvariantCulture, $"{point.X:0.#} {point.Y:0.#}");
}

/// <summary>A place to sign with a pen, a finger or the mouse. People who can't draw switch to Type and write their name.</summary>
public sealed partial class LiteSignaturePad : UserControl
{
    private readonly Kit _kit;
    private readonly List<List<Point>> _lines = [];
    private readonly Canvas _canvas = new() { Width = SignatureSvg.Width, Height = SignatureSvg.Height, Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent) };
    private readonly TextBox _name = InputParts.Bare(new TextBox { TextAlignment = TextAlignment.Center, VerticalAlignment = VerticalAlignment.Center, IsSpellCheckEnabled = false });
    private readonly TextBlock _hint;
    private readonly Border _line = new() { Height = 1 };
    private readonly Border _pad = new() { BorderThickness = new Thickness(1), CornerRadius = new CornerRadius(8) };
    private readonly Border _bar = new();
    private bool _isTyping;
    private bool _isDrawing;

    /// <summary>Creates an empty pad.</summary>
    public LiteSignaturePad()
    {
        _kit = new Kit(this, Update);
        _hint = _kit.Text("", "ChatMuted");
        AutomationProperties.SetAccessibilityView(_hint, AccessibilityView.Raw);
        var bottom = Kit.Column(4, _hint, _line);
        bottom.VerticalAlignment = VerticalAlignment.Bottom;
        bottom.IsHitTestVisible = false;
        _pad.Child = new Grid { Children = { bottom, new Viewbox { Child = _canvas }, _name } };
        _pad.SizeChanged += (_, e) =>
        {
            // Three times as wide as it is high, as the SVG is.
            _pad.Height = Math.Round(e.NewSize.Width / 3);
            bottom.Margin = new Thickness(24, 0, 24, _pad.Height * 0.22);
            Fit();
        };
        _canvas.PointerPressed += OnPressed;
        _canvas.PointerMoved += OnMoved;
        _canvas.PointerReleased += OnReleased;
        _canvas.PointerCaptureLost += OnReleased;
        _name.TextChanged += (_, _) =>
        {
            Fit();
            Changed();
        };
        Content = Kit.Column(8, _bar, _pad);
        _kit.Update();
    }

    /// <summary>The person signed, or took something back. <see cref="Svg"/> has the signature.</summary>
    public event EventHandler? SvgChanged;

    /// <summary>The signature as an SVG, or null while there is none.</summary>
    public string? Svg => _isTyping ? SignatureSvg.From(_name.Text) : SignatureSvg.From(_lines);

    /// <summary>Takes the signature away.</summary>
    public void Clear()
    {
        _lines.Clear();
        _name.Text = "";
        Changed();
    }

    private void Changed()
    {
        _kit.Update();
        SvgChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Fit()
    {
        double scale = _pad.ActualWidth / SignatureSvg.Width;
        _name.FontSize = _name.Text.Length == 0 || scale <= 0 ? 14 : Math.Max(12, SignatureSvg.FontSize(_name.Text) * scale);
        _name.FontFamily = new FontFamily(_name.Text.Length == 0 ? "Segoe UI Variable, Segoe UI" : "Segoe Script, Ink Free");
    }

    private void OnPressed(object sender, PointerRoutedEventArgs e)
    {
        _isDrawing = _canvas.CapturePointer(e.Pointer);
        _lines.Add([e.GetCurrentPoint(_canvas).Position]);
        Draw(_lines[^1], isNew: true);
        _hint.Text = "";
        e.Handled = true;
    }

    private void OnMoved(object sender, PointerRoutedEventArgs e)
    {
        if (!_isDrawing) return;
        var points = _lines[^1];
        foreach (var point in e.GetIntermediatePoints(_canvas).Reverse().Select(point => point.Position))
        {
            // Points closer than this only make the line shake.
            if (Math.Abs(point.X - points[^1].X) + Math.Abs(point.Y - points[^1].Y) >= 4) points.Add(point);
        }
        Draw(points, isNew: false);
    }

    private void OnReleased(object sender, PointerRoutedEventArgs e)
    {
        if (!_isDrawing) return;
        _isDrawing = false;
        _canvas.ReleasePointerCapture(e.Pointer);
        Changed();
    }

    private void Draw(List<Point> points, bool isNew)
    {
        var figure = new PathFigure { StartPoint = points[0], IsFilled = false };
        for (int i = 1; i < points.Count - 1; i++) figure.Segments.Add(new QuadraticBezierSegment { Point1 = points[i], Point2 = SignatureSvg.Middle(points[i], points[i + 1]) });
        figure.Segments.Add(new LineSegment { Point = points.Count == 1 ? new Point(points[0].X + 0.1, points[0].Y) : points[^1] });
        var path = new Path
        {
            Data = new PathGeometry { Figures = { figure } },
            Stroke = _kit.Brush("LiteFg"),
            StrokeThickness = 3,
            StrokeStartLineCap = PenLineCap.Round,
            StrokeEndLineCap = PenLineCap.Round,
            StrokeLineJoin = PenLineJoin.Round,
            IsHitTestVisible = false,
        };
        if (!isNew) _canvas.Children.RemoveAt(_canvas.Children.Count - 1);
        _canvas.Children.Add(path);
    }

    private void Update()
    {
        var words = LiteInputLabels.Current;
        bool isEmpty = Svg is null;
        var modes = _kit.Keep(new SelectorBar());
        modes.Items.Add(new SelectorBarItem { Text = words.Draw, IsSelected = !_isTyping });
        modes.Items.Add(new SelectorBarItem { Text = words.Type, IsSelected = _isTyping });
        modes.SelectionChanged += (_, _) =>
        {
            bool isTyping = modes.Items.IndexOf(modes.SelectedItem) == 1;
            if (isTyping == _isTyping) return;
            _isTyping = isTyping;
            Changed();
            if (isTyping) _name.Focus(FocusState.Programmatic);
        };
        var undo = _isTyping ? null : _kit.IconButton("\uE7A7", words.Undo, () =>
        {
            _lines.RemoveAt(_lines.Count - 1);
            Changed();
        }, !isEmpty);
        var clear = _kit.Button(words.Clear, Clear, "SubtleButtonStyle");
        clear.IsEnabled = !isEmpty;
        _bar.Child = Kit.Columns("*,Auto,Auto", 4, modes, undo, clear);

        _pad.Background = _kit.Brush("LiteBg");
        _pad.BorderBrush = _kit.Brush("LiteLineStrong");
        _line.Background = _kit.Brush("LiteLineStrong");
        _hint.Text = isEmpty && !_isTyping ? words.SignHere : "";
        _canvas.Visibility = ChatParts.Shown(!_isTyping);
        _name.Visibility = ChatParts.Shown(_isTyping);
        _name.PlaceholderText = words.FullName;
        AutomationProperties.SetName(_name, words.FullName);
        AutomationProperties.SetName(_pad, isEmpty ? words.Signature : words.Signed);
        _canvas.Children.Clear();
        foreach (var points in _lines) Draw(points, isNew: true);
    }
}
