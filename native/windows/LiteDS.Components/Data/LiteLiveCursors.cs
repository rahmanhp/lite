using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Where somebody points.</summary>
/// <param name="Id">Your own name for them.</param>
/// <param name="Name">The name next to the cursor.</param>
/// <param name="X">From 0 on the left to 1 on the right.</param>
/// <param name="Y">From 0 on top to 1 at the bottom.</param>
/// <param name="Message">Something they say next to the cursor.</param>
public sealed record LiteLiveCursor(string Id, string Name, double X, double Y, string? Message = null);

/// <summary>
/// The cursors of other people over your content, each in its own color. Send new places a few times per second: the cursors
/// glide between them. Narrator skips them.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Area))]
public sealed partial class LiteLiveCursors : UserControl
{
    /// <summary>Identifies <see cref="Area"/>.</summary>
    public static readonly DependencyProperty AreaProperty = Property<LiteLiveCursors, FrameworkElement>(nameof(Area), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Cursors"/>.</summary>
    public static readonly DependencyProperty CursorsProperty = Property<LiteLiveCursors, IReadOnlyList<LiteLiveCursor>>(nameof(Cursors), [], c => c.Move());

    private readonly Kit _kit;
    private readonly Canvas _canvas = new() { IsHitTestVisible = false };
    private readonly Dictionary<string, (Grid Mark, TranslateTransform Place, LiteLiveCursor Cursor)> _marks = [];

    /// <summary>Creates it without cursors.</summary>
    public LiteLiveCursors()
    {
        _canvas.SizeChanged += (_, e) =>
        {
            _canvas.Clip = new RectangleGeometry { Rect = new Rect(0, 0, e.NewSize.Width, e.NewSize.Height) };
            Move(false);
        };
        AutomationProperties.SetAccessibilityView(_canvas, AccessibilityView.Raw);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>Your content under the cursors.</summary>
    public FrameworkElement? Area { get => (FrameworkElement?)GetValue(AreaProperty); set => SetValue(AreaProperty, value); }

    /// <summary>The people and where they point.</summary>
    public IReadOnlyList<LiteLiveCursor> Cursors { get => (IReadOnlyList<LiteLiveCursor>)GetValue(CursorsProperty); set => SetValue(CursorsProperty, value); }

    private void Update()
    {
        var room = new Grid();
        if (Area is not null) room.Children.Add(_kit.Host(Area));
        room.Children.Add(_kit.Host(_canvas));
        Content = room;
        Move(false);
    }

    private void Move() => Move(true);

    private void Move(bool glides)
    {
        foreach (string id in _marks.Keys.Where(id => Cursors.All(cursor => cursor.Id != id)).ToList())
        {
            _canvas.Children.Remove(_marks[id].Mark);
            _marks.Remove(id);
        }
        for (int i = 0; i < Cursors.Count; i++)
        {
            var cursor = Cursors[i];
            double x = Math.Clamp(cursor.X, 0, 1) * _canvas.ActualWidth, y = Math.Clamp(cursor.Y, 0, 1) * _canvas.ActualHeight;
            bool isNew = !_marks.TryGetValue(cursor.Id, out var mark);
            if (isNew || mark.Cursor.Message != cursor.Message || mark.Cursor.Name != cursor.Name)
            {
                if (!isNew) _canvas.Children.Remove(mark.Mark);
                var place = mark.Place ?? new TranslateTransform();
                mark = (Draw(cursor, _kit.PersonBrush(i)), place, cursor);
                mark.Mark.RenderTransform = place;
                _canvas.Children.Add(mark.Mark);
            }
            _marks[cursor.Id] = mark with { Cursor = cursor };
            double time = glides && !isNew ? 350 : 0;
            DataKit.Glide(mark.Place, "X", x, time);
            DataKit.Glide(mark.Place, "Y", y, time);
        }
    }

    private Grid Draw(LiteLiveCursor cursor, Brush color)
    {
        var white = new SolidColorBrush(Microsoft.UI.Colors.White);
        var arrow = new Polygon { Fill = color, Stroke = white, StrokeThickness = 1.5, StrokeLineJoin = PenLineJoin.Round, HorizontalAlignment = HorizontalAlignment.Left };
        foreach (var point in new Point[] { new(2, 1.5), new(17, 8), new(10.5, 10.5), new(8, 17) }) arrow.Points.Add(point);
        var name = _kit.Text(cursor.Name, "ChatCaption", oneLine: true);
        name.Foreground = white;
        name.FontWeight = FontWeights.SemiBold;
        var message = cursor.Message is null ? null : _kit.Text(cursor.Message, "ChatText");
        if (message is not null)
        {
            message.Foreground = white;
            message.MaxWidth = 200;
        }
        var bubble = new Border
        {
            Background = color,
            CornerRadius = new CornerRadius(8),
            Padding = new Thickness(8, 4, 8, 4),
            Margin = new Thickness(12, 0, 0, 0),
            HorizontalAlignment = HorizontalAlignment.Left,
            Child = Kit.Column(2, name, message),
        };
        return Kit.Rows("Auto,Auto", arrow, bubble);
    }
}
