using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One line of a <see cref="LiteGantt"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Name">What has to be done.</param>
/// <param name="Start">The first day.</param>
/// <param name="End">The last day, included.</param>
/// <param name="Progress">How much is done, from 0 to 1.</param>
/// <param name="After">Ids of the tasks that have to be done first.</param>
/// <param name="Tone">The color.</param>
/// <param name="IsMilestone">A moment, such as a launch.</param>
public sealed record LiteGanttTask(
    string Id, string Name, DateTime Start, DateTime End, double Progress = 0, IReadOnlyList<string>? After = null, LiteDataTone Tone = LiteDataTone.Blue, bool IsMilestone = false);

/// <summary>How much time fits on the screen of a <see cref="LiteGantt"/>.</summary>
public enum LiteGanttZoom
{
    /// <summary>Every day has its number.</summary>
    Days,

    /// <summary>Every week has its number.</summary>
    Weeks,

    /// <summary>Only the months.</summary>
    Months,
}

/// <summary>
/// A plan with its tasks over time, and what has to be done before what. With <see cref="CanMove"/> people drag a bar, or
/// press the left and right arrow keys on it. With Shift the arrow keys move the end.
/// </summary>
public sealed partial class LiteGantt : UserControl
{
    /// <summary>Identifies <see cref="Tasks"/>.</summary>
    public static readonly DependencyProperty TasksProperty = Property<LiteGantt, IReadOnlyList<LiteGanttTask>>(nameof(Tasks), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Zoom"/>.</summary>
    public static readonly DependencyProperty ZoomProperty = Property<LiteGantt, LiteGanttZoom>(nameof(Zoom), LiteGanttZoom.Weeks, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Today"/>.</summary>
    public static readonly DependencyProperty TodayProperty = Property<LiteGantt, DateTime>(nameof(Today), DateTime.Today, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanMove"/>.</summary>
    public static readonly DependencyProperty CanMoveProperty = Property<LiteGantt, bool>(nameof(CanMove), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private const double Head = 48, RowHeight = 40;
    private double _offset = double.NaN;

    /// <summary>Creates an empty plan.</summary>
    public LiteGantt()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person changed a task. <see cref="Tasks"/> has the new days too.</summary>
    public event EventHandler<LiteGanttTask>? TaskChanged;

    /// <summary>The tasks in their order.</summary>
    public IReadOnlyList<LiteGanttTask> Tasks { get => (IReadOnlyList<LiteGanttTask>)GetValue(TasksProperty); set => SetValue(TasksProperty, value); }

    /// <summary>How much time shows. People switch it too.</summary>
    public LiteGanttZoom Zoom { get => (LiteGanttZoom)GetValue(ZoomProperty); set => SetValue(ZoomProperty, value); }

    /// <summary>Gets a red line.</summary>
    public DateTime Today { get => (DateTime)GetValue(TodayProperty); set => SetValue(TodayProperty, value); }

    /// <summary>People may change the days.</summary>
    public bool CanMove { get => (bool)GetValue(CanMoveProperty); set => SetValue(CanMoveProperty, value); }

    private double DayWidth => Zoom switch { LiteGanttZoom.Days => 40, LiteGanttZoom.Weeks => 18, _ => 6 };

    private void Update()
    {
        if (Tasks.Count == 0)
        {
            Content = null;
            return;
        }
        var zooms = _kit.Keep(new SelectorBar { HorizontalAlignment = HorizontalAlignment.Left, Margin = new Thickness(4, 0, 0, 0) });
        AutomationProperties.SetName(zooms, DataKit.Words.View);
        string[] names = [DataKit.Words.Days, DataKit.Words.Weeks, DataKit.Words.Months];
        for (int i = 0; i < names.Length; i++) zooms.Items.Add(new SelectorBarItem { Text = names[i], IsSelected = i == (int)Zoom });
        zooms.SelectionChanged += (_, _) =>
        {
            int chosen = zooms.Items.IndexOf(zooms.SelectedItem);
            if (chosen < 0 || chosen == (int)Zoom) return;
            _offset = double.NaN;
            DispatcherQueue.TryEnqueue(() => Zoom = (LiteGanttZoom)chosen);
        };

        // Whole weeks around the plan, and they stay when a bar moves inside them.
        var start = Tasks.Min(task => task.Start).Date;
        var first = start.AddDays(-(((int)start.DayOfWeek + 6) % 7) - 7);
        int count = (Tasks.Max(task => task.End).Date - first).Days / 7 * 7 + 21;
        double height = Head + RowHeight * Tasks.Count;
        var titles = new StackPanel { Width = 160, Padding = new Thickness(0, Head, 0, 0) };
        foreach (var task in Tasks)
        {
            var title = _kit.Text(task.Name, oneLine: true);
            title.Margin = new Thickness(16, 0, 8, 0);
            AutomationProperties.SetAccessibilityView(title, AccessibilityView.Raw);
            titles.Children.Add(new Border { Height = RowHeight, Child = title });
        }
        var plan = new Canvas { Width = DayWidth * count, Height = height, HorizontalAlignment = HorizontalAlignment.Left };
        DrawDays(plan, first, count, height);
        DrawLinks(plan, first);
        for (int i = 0; i < Tasks.Count; i++) plan.Children.Add(Bar(Tasks[i], first, i));
        int today = (Today.Date - first).Days;
        if (today >= 0 && today < count) plan.Children.Add(DataKit.Place(new Border { Width = 2, Height = height - Head, Background = _kit.Brush("LiteDanger"), IsHitTestVisible = false }, DayWidth * (today + 0.5) - 1, Head));

        var scroll = new ScrollViewer
        {
            Content = plan,
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
        };
        if (double.IsNaN(_offset)) _offset = Math.Max(0, DayWidth * (start - first).Days - 16);
        double offset = _offset;
        scroll.Loaded += (_, _) => scroll.ChangeView(offset, null, null, true);
        scroll.ViewChanged += (_, e) =>
        {
            if (!e.IsIntermediate) _offset = scroll.HorizontalOffset;
        };
        Content = _kit.Card(Kit.Say(Kit.Rows("Auto,Auto,Auto", zooms, _kit.Line(),
            Kit.Columns("Auto,Auto,*", 0, titles, new Border { Width = 1, Background = _kit.Brush("LiteLine") }, scroll)), DataKit.Words.Schedule), 0);
    }

    private void DrawDays(Canvas plan, DateTime first, int count, double height)
    {
        void Line(double x, double y, double width, double tall, string color) => plan.Children.Add(DataKit.Place(new Border { Width = width, Height = tall, Background = _kit.Brush(color) }, x, y));
        for (int i = 0; i < count; i++)
        {
            var date = first.AddDays(i);
            bool isMonday = date.DayOfWeek == DayOfWeek.Monday;
            if (Zoom != LiteGanttZoom.Months && date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday) Line(i * DayWidth, Head, DayWidth, height - Head, "LiteSurface");
            if (Zoom == LiteGanttZoom.Days || Zoom == LiteGanttZoom.Weeks && isMonday || Zoom == LiteGanttZoom.Months && date.Day == 1) Line(i * DayWidth, Head, 1, height - Head, "LiteLine");
            int left = Math.Min(count - i, DateTime.DaysInMonth(date.Year, date.Month) - date.Day + 1);
            // The first month may have only a few days in the plan: no name is better than half a name.
            if (date.Day == 1 || i == 0 && left * DayWidth >= (Zoom == LiteGanttZoom.Months ? 34 : 130))
            {
                var name = _kit.Text(date.ToString(Zoom == LiteGanttZoom.Months ? "MMM" : "Y", CultureInfo.CurrentCulture), "ChatCaption", "LiteFg", true);
                name.MaxWidth = Math.Max(0, left * DayWidth - 8);
                AutomationProperties.SetAccessibilityView(name, AccessibilityView.Raw);
                plan.Children.Add(DataKit.Place(name, i * DayWidth + 6, 6));
            }
            if (Zoom != LiteGanttZoom.Days && !(isMonday && Zoom == LiteGanttZoom.Weeks)) continue;
            var number = _kit.Text(date.Day.ToString(CultureInfo.CurrentCulture), "ChatCaption", date == Today.Date ? "LiteLink" : null);
            number.FontSize = 11;
            AutomationProperties.SetAccessibilityView(number, AccessibilityView.Raw);
            plan.Children.Add(DataKit.Place(number, i * DayWidth + 6, 26));
        }
        for (int i = 0; i <= Tasks.Count; i++) Line(0, Head + i * RowHeight, count * DayWidth, 1, "LiteLine");
    }

    /// <summary>From the end of a task to the start of the one that waits for it.</summary>
    private void DrawLinks(Canvas plan, DateTime first)
    {
        const double turn = 6;
        for (int to = 0; to < Tasks.Count; to++)
        {
            foreach (string id in Tasks[to].After ?? [])
            {
                int from = Tasks.ToList().FindIndex(task => task.Id == id);
                if (from < 0) continue;
                double x1 = ((Tasks[from].End.Date - first).Days + 1) * DayWidth, x2 = (Tasks[to].Start.Date - first).Days * DayWidth;
                double y1 = Head + (from + 0.5) * RowHeight, y2 = Head + (to + 0.5) * RowHeight;
                var line = new Polyline { Stroke = _kit.Brush("LiteLineStrong"), StrokeThickness = 1.5, StrokeLineJoin = PenLineJoin.Round, IsHitTestVisible = false };
                void To(double x, double y) => line.Points.Add(new Point(x, y));
                To(x1, y1);
                if (x2 - x1 >= turn)
                {
                    To(x1 + turn / 2, y1);
                    To(x1 + turn / 2, y2);
                }
                else
                {
                    To(x1 + turn, y1);
                    To(x1 + turn, y2 - RowHeight / 2);
                    To(x2 - turn, y2 - RowHeight / 2);
                    To(x2 - turn, y2);
                }
                To(x2, y2);
                plan.Children.Add(line);
            }
        }
    }

    private FrameworkElement Bar(LiteGanttTask task, DateTime first, int row)
    {
        int days = (task.End.Date - task.Start.Date).Days + 1;
        double x = (task.Start.Date - first).Days * DayWidth;
        FrameworkElement shape;
        if (task.IsMilestone)
        {
            // The box around it is as wide as the turned square, or the button cuts its corners.
            var square = new Border { Width = 14, Height = 14, CornerRadius = new CornerRadius(2), Background = _kit.Brush(task.Tone.Solid()), RenderTransform = new RotateTransform { Angle = 45, CenterX = 7, CenterY = 7 } };
            shape = new Grid { Width = 24, Height = 24, Children = { square } };
        }
        else
        {
            double part = Math.Clamp(task.Progress, 0, 1);
            shape = new Grid
            {
                Width = Math.Max(4, days * DayWidth),
                Height = 24,
                CornerRadius = new CornerRadius(4),
                Background = _kit.Brush("LiteBg"),
                Children =
                {
                    new Border { Background = _kit.Brush(task.Tone.Solid()), Opacity = 0.3 },
                    Kit.Shares(0, (part, new Border { Background = _kit.Brush(task.Tone.Solid()) }), (1 - part, null)),
                },
            };
        }
        var others = Tasks.Where(other => task.After?.Contains(other.Id) == true).Select(other => other.Name).ToList();
        string when = string.Join(" – ", new[] { task.Start, task.End }.Select(day => day.ToString("M", CultureInfo.CurrentCulture)).Distinct());
        string name = Kit.Join(task.Name, when, task.IsMilestone ? null : DataKit.Words.PercentDone((int)Math.Round(task.Progress * 100)), others.Count == 0 ? null : DataKit.Words.AfterTasks(others));
        double top = Head + row * RowHeight + (RowHeight - shape.Height) / 2;
        if (!CanMove) return DataKit.Place(Kit.Say(shape, name), x, top);

        var bar = _kit.RowButton(shape, name, () => { }, 0);
        bar.Padding = new Thickness(0);
        bar.MinHeight = bar.MinWidth = 0;
        bar.BorderThickness = new Thickness(0);
        ToolTipService.SetToolTip(bar, $"{task.Name}\n{when}");
        void Shift(int by) => Change(task, task with { Start = task.Start.AddDays(by), End = task.End.AddDays(by) });
        void Stretch(int by)
        {
            if (!task.IsMilestone && days + by > 0) Change(task, task with { End = task.End.AddDays(by) });
        }
        bar.PreviewKeyDown += (_, e) =>
        {
            int by = e.Key == VirtualKey.Left ? -1 : e.Key == VirtualKey.Right ? 1 : 0;
            if (by == 0) return;
            e.Handled = true;
            if (Microsoft.UI.Input.InputKeyboardSource.GetKeyStateForCurrentThread(VirtualKey.Shift).HasFlag(Windows.UI.Core.CoreVirtualKeyStates.Down)) Stretch(by);
            else Shift(by);
        };
        var menu = new MenuFlyout();
        menu.Items.Add(DataKit.Entry(DataKit.Words.DayEarlier, null, () => Shift(-1)));
        menu.Items.Add(DataKit.Entry(DataKit.Words.DayLater, null, () => Shift(1)));
        if (!task.IsMilestone)
        {
            menu.Items.Add(DataKit.Entry(DataKit.Words.EndEarlier, null, () => Stretch(-1), days > 1));
            menu.Items.Add(DataKit.Entry(DataKit.Words.EndLater, null, () => Stretch(1)));
        }
        bar.ContextFlyout = menu;
        double moved = 0;
        int Days() => (int)Math.Round(moved / DayWidth);
        bar.ManipulationMode = ManipulationModes.TranslateX;
        bar.ManipulationDelta += (_, e) =>
        {
            moved += e.Delta.Translation.X;
            Canvas.SetLeft(bar, x + Days() * DayWidth);
        };
        bar.ManipulationCompleted += (_, _) =>
        {
            int by = Days();
            moved = 0;
            if (by != 0) DispatcherQueue.TryEnqueue(() => Shift(by));
        };
        return DataKit.Place(bar, x, top);
    }

    private void Change(LiteGanttTask old, LiteGanttTask task)
    {
        Tasks = [.. Tasks.Select(item => item.Id == old.Id ? task : item)];
        TaskChanged?.Invoke(this, task);
    }
}
