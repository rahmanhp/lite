using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Dispatching;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Text that shows up word by word, once it is on the screen. Narrator reads the whole text at once. It takes its size and
/// weight from <c>FontSize</c> and <c>FontWeight</c>, as the other text effects do.
/// </summary>
public sealed partial class LiteTextReveal : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteTextReveal, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Stagger"/>.</summary>
    public static readonly DependencyProperty StaggerProperty = Property<LiteTextReveal, double>(nameof(Stagger), 0.05, _ => { });

    /// <summary>Identifies <see cref="Progress"/>.</summary>
    public static readonly DependencyProperty ProgressProperty = Property<LiteTextReveal, double>(nameof(Progress), double.NaN, c => c.Color());

    private readonly Kit _kit;
    private readonly WordPanel _words = new();
    private bool _isShown = !Kit.Moves;
    private string? _built;

    /// <summary>Creates an empty text.</summary>
    public LiteTextReveal()
    {
        Content = _words;
        EffectKit.Seen(this, isSeen =>
        {
            if (isSeen) Reveal();
        });
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The words.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Seconds between two words.</summary>
    public double Stagger { get => (double)GetValue(StaggerProperty); set => SetValue(StaggerProperty, value); }

    /// <summary>
    /// From 0 to 1, to give the words their color with something else, such as how far people scrolled. They are then there from
    /// the start, a little lighter. Not a number, the default, shows them one by one.
    /// </summary>
    public double Progress { get => (double)GetValue(ProgressProperty); set => SetValue(ProgressProperty, value); }

    private bool Follows => !double.IsNaN(Progress);

    private void Update()
    {
        // The words that are still coming in go on when only the theme changed.
        if (_built == Text)
        {
            Color();
            return;
        }
        _built = Text;
        _words.Children.Clear();
        string[] words = EffectKit.Words(Text);
        for (int i = 0; i < words.Length; i++)
        {
            var text = EffectKit.Quiet(new TextBlock { Text = words[i], RenderTransform = new TranslateTransform() });
            var room = new Grid { Children = { text } };
            room.SizeChanged += (_, e) => room.Clip = new RectangleGeometry { Rect = new Rect(0, 0, e.NewSize.Width, e.NewSize.Height) };
            if (!_isShown && !Follows) text.Opacity = 0;
            if (i < words.Length - 1)
            {
                var gap = new Gap();
                Grid.SetColumn(gap, 1);
                room.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                room.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                room.Children.Add(gap);
            }
            _words.Children.Add(room);
        }
        AutomationProperties.SetName(this, Text);
        Color();
    }

    private void Reveal()
    {
        if (_isShown || Follows) return;
        _isShown = true;
        for (int i = 0; i < _words.Children.Count; i++)
        {
            var text = (TextBlock)((Grid)_words.Children[i]).Children[0];
            ((TranslateTransform)text.RenderTransform).Y = text.ActualHeight;
            EffectKit.Glide(text.RenderTransform, "Y", 0, EffectKit.Motion("Slower"), i * Stagger * 1000);
            EffectKit.Glide(text, "Opacity", 1, EffectKit.Motion("Slow"), i * Stagger * 1000);
        }
    }

    private void Color()
    {
        if (!Follows) return;
        for (int i = 0; i < _words.Children.Count; i++)
        {
            // Starts at 0.6, so that the words that still wait are easy to read.
            double share = Kit.Moves ? Math.Clamp(Progress * _words.Children.Count - i, 0, 1) : 1;
            ((Grid)_words.Children[i]).Children[0].Opacity = 0.6 + 0.4 * share;
        }
    }
}

/// <summary>Text with a band of light that passes over it, for something that is being worked on.</summary>
public sealed partial class LiteTextShimmer : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteTextShimmer, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteTextShimmer, double>(nameof(Duration), 2.4, _ => { });

    private readonly Kit _kit;

    /// <summary>Creates an empty text.</summary>
    public LiteTextShimmer()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The words.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Seconds for one pass of the light.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    private void Update()
    {
        Windows.UI.Color quiet = _kit.Color("LiteFgMutedColor"), bright = _kit.Color("LiteFgColor");
        var brush = EffectKit.Gradient(-0.6, 0, quiet, bright, quiet);
        var text = new TextBlock { Text = Text, TextWrapping = TextWrapping.Wrap, Foreground = brush, HorizontalAlignment = HorizontalAlignment.Left };
        Content = EffectKit.Moving(text, seconds =>
        {
            double at = EffectKit.Share(seconds / Duration) * 1.8 - 0.6;
            (brush.StartPoint, brush.EndPoint) = (new Point(at, 0.5), new Point(at + 0.6, 0.5));
        });
    }
}

/// <summary>The colors of a <see cref="LiteGradientText"/>. They are text colors, so they are easy to read in Light and Dark.</summary>
public enum LiteGradientTone
{
    /// <summary>Blue and cyan.</summary>
    Brand,

    /// <summary>Cyan and green.</summary>
    Cool,

    /// <summary>Red and amber.</summary>
    Warm,

    /// <summary>The text color and its quiet version.</summary>
    Fade,
}

/// <summary>Text in a gradient of two Lite colors, for one word or line in a large heading.</summary>
public sealed partial class LiteGradientText : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteGradientText, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tone"/>.</summary>
    public static readonly DependencyProperty ToneProperty = Property<LiteGradientText, LiteGradientTone>(nameof(Tone), LiteGradientTone.Brand, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsAnimated"/>.</summary>
    public static readonly DependencyProperty IsAnimatedProperty = Property<LiteGradientText, bool>(nameof(IsAnimated), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteGradientText, double>(nameof(Duration), 8d, _ => { });

    private readonly Kit _kit;

    /// <summary>Creates an empty text.</summary>
    public LiteGradientText()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The words.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>The colors.</summary>
    public LiteGradientTone Tone { get => (LiteGradientTone)GetValue(ToneProperty); set => SetValue(ToneProperty, value); }

    /// <summary>Moves the colors slowly.</summary>
    public bool IsAnimated { get => (bool)GetValue(IsAnimatedProperty); set => SetValue(IsAnimatedProperty, value); }

    /// <summary>Seconds for the colors to move there and back.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    private void Update()
    {
        var (outer, inner) = Tone switch
        {
            LiteGradientTone.Cool => ("LiteInfoColor", "LiteSuccessColor"),
            LiteGradientTone.Warm => ("LiteDangerColor", "LiteWarningColor"),
            LiteGradientTone.Fade => ("LiteFgColor", "LiteFgMutedColor"),
            _ => ("LiteLinkColor", "LiteInfoColor"),
        };
        var brush = EffectKit.Gradient(0, 1, _kit.Color(outer), _kit.Color(inner), _kit.Color(outer));
        var text = new TextBlock { Text = Text, TextWrapping = TextWrapping.Wrap, Foreground = brush, HorizontalAlignment = HorizontalAlignment.Left };
        Content = !IsAnimated ? text : EffectKit.Moving(text, seconds =>
        {
            double turn = EffectKit.Share(seconds / Duration) * 2, at = EffectKit.EaseInOut(turn > 1 ? 2 - turn : turn);
            (brush.StartPoint, brush.EndPoint) = (new Point(-at, 0.5), new Point(2 - at, 0.5));
        });
    }
}

/// <summary>
/// Text whose letters roll through random signs until they are right, from the first to the last. It starts when it comes on the
/// screen and with every new text. Every letter keeps its own width, so nothing around it moves.
/// </summary>
public sealed partial class LiteTextScramble : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteTextScramble, string>(nameof(Text), "", c =>
    {
        c._kit.Changed();
        c.Play();
    });

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteTextScramble, double>(nameof(Duration), 0.9, _ => { });

    /// <summary>Identifies <see cref="Letters"/>.</summary>
    public static readonly DependencyProperty LettersProperty = Property<LiteTextScramble, string>(nameof(Letters), "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=", _ => { });

    private readonly Kit _kit;
    private readonly WordPanel _words = new();
    private readonly List<(TextBlock Right, TextBlock Roll)> _letters = [];
    private readonly DispatcherQueueTimer _timer;
    private DateTime _start;
    private bool _isSeen;

    /// <summary>Creates an empty text.</summary>
    public LiteTextScramble()
    {
        Content = _words;
        _timer = DispatcherQueue.CreateTimer();
        _timer.Interval = TimeSpan.FromMilliseconds(45);
        _timer.Tick += (_, _) => Roll();
        Kit.Gone(this, _timer.Stop);
        EffectKit.Seen(this, isSeen =>
        {
            if (!isSeen || _isSeen) return;
            _isSeen = true;
            Play();
        });
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The words.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Seconds until every letter is right.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    /// <summary>The signs it picks from.</summary>
    public string Letters { get => (string)GetValue(LettersProperty); set => SetValue(LettersProperty, value); }

    private void Update()
    {
        _words.Children.Clear();
        _letters.Clear();
        string[] words = EffectKit.Words(Text);
        for (int i = 0; i < words.Length; i++)
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal };
            foreach (char sign in words[i])
            {
                TextBlock right = EffectKit.Quiet(new TextBlock { Text = sign.ToString() }), roll = EffectKit.Quiet(new TextBlock { Foreground = _kit.Brush("LiteFgMuted") });
                // A canvas takes no space, so a wide sign does not push the next letter away.
                row.Children.Add(new Grid { Children = { right, new Canvas { Children = { roll } } } });
                _letters.Add((right, roll));
            }
            if (i < words.Length - 1) row.Children.Add(new Gap());
            _words.Children.Add(row);
        }
        AutomationProperties.SetName(this, Text);
    }

    private void Play()
    {
        if (!_isSeen || !Kit.Moves || Letters.Length == 0) return;
        _start = DateTime.UtcNow;
        _timer.Start();
        Roll();
    }

    private void Roll()
    {
        double share = (DateTime.UtcNow - _start).TotalSeconds / Duration;
        if (share >= 1) _timer.Stop();
        for (int i = 0; i < _letters.Count; i++)
        {
            bool isRight = share * _letters.Count >= i + 1 || share >= 1;
            _letters[i].Right.Opacity = isRight ? 1 : 0;
            _letters[i].Roll.Text = isRight ? "" : Letters[Random.Shared.Next(Letters.Length)].ToString();
        }
    }
}

/// <summary>
/// One line of text that turns into the next text: letters that are in both slide to their new place, the others fade in and out.
/// Good for short words, such as Save, Saving and Saved.
/// </summary>
public sealed partial class LiteTextMorph : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteTextMorph, string>(nameof(Text), "", c => c.Show(true));

    private readonly Canvas _room = new() { HorizontalAlignment = HorizontalAlignment.Left };
    private readonly Dictionary<string, FrameworkElement> _letters = [];

    /// <summary>Creates an empty text.</summary>
    public LiteTextMorph()
    {
        IsTabStop = false;
        Content = _room;
        Loaded += (_, _) => Show(false);
        Show(false);
    }

    /// <summary>The words. Give a new text to turn them.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>A name for each letter. The second e of a word stays the second e of the next one.</summary>
    internal static List<string> Names(string text)
    {
        var count = new Dictionary<char, int>();
        return [.. text.Select(letter => $"{letter}{count[letter] = count.GetValueOrDefault(letter) + 1}")];
    }

    private void Show(bool moves)
    {
        // Before it is on screen there is nothing to move from.
        moves = moves && IsLoaded;
        AutomationProperties.SetName(this, Text);
        var names = Names(Text);
        foreach (string old in _letters.Keys.Except(names).ToList())
        {
            var letter = _letters[old];
            _letters.Remove(old);
            if (moves) EffectKit.Glide(letter, "Opacity", 0, EffectKit.Motion("Fast"), done: () => _room.Children.Remove(letter));
            else _room.Children.Remove(letter);
        }
        var added = names.Where(name => !_letters.ContainsKey(name)).ToHashSet();
        foreach (string name in added)
        {
            FrameworkElement letter = name[0] == ' ' ? new Gap() : EffectKit.Quiet(new TextBlock { Text = name[..1] });
            letter.RenderTransform = new TranslateTransform();
            _letters[name] = letter;
            _room.Children.Add(letter);
        }
        // Gives the new letters the font of this control, and so their width.
        _room.UpdateLayout();
        double x = 0, height = 0;
        foreach (string name in names)
        {
            var letter = _letters[name];
            var place = (TranslateTransform)letter.RenderTransform;
            if (moves && !added.Contains(name)) EffectKit.Glide(place, "X", x, EffectKit.Motion("Slow"));
            else
            {
                var at = new TranslateTransform { X = x };
                letter.RenderTransform = at;
                if (moves)
                {
                    letter.Opacity = 0;
                    EffectKit.Glide(letter, "Opacity", 1, EffectKit.Motion("Slow"));
                }
            }
            x += letter.ActualWidth;
            height = Math.Max(height, letter.ActualHeight);
        }
        (_room.Width, _room.Height) = (x, height);
    }
}

/// <summary>
/// Words that are typed and erased, one after the other. Narrator reads all of them once, as a list. When people turned
/// animations off, the first one is simply there.
/// </summary>
public sealed partial class LiteTypewriter : UserControl
{
    /// <summary>Identifies <see cref="Words"/>.</summary>
    public static readonly DependencyProperty WordsProperty = Property<LiteTypewriter, IReadOnlyList<string>>(nameof(Words), [], c => c.Start());

    /// <summary>Identifies <see cref="LetterDuration"/>.</summary>
    public static readonly DependencyProperty LetterDurationProperty = Property<LiteTypewriter, double>(nameof(LetterDuration), 0.07, _ => { });

    /// <summary>Identifies <see cref="Pause"/>.</summary>
    public static readonly DependencyProperty PauseProperty = Property<LiteTypewriter, double>(nameof(Pause), 1.8, _ => { });

    /// <summary>Identifies <see cref="Loops"/>.</summary>
    public static readonly DependencyProperty LoopsProperty = Property<LiteTypewriter, bool>(nameof(Loops), true, _ => { });

    /// <summary>Identifies <see cref="ShowsCursor"/>.</summary>
    public static readonly DependencyProperty ShowsCursorProperty = Property<LiteTypewriter, bool>(nameof(ShowsCursor), true, c => c._kit.Changed());

    // Keeps the height of the line while nothing is typed.
    private const string Nothing = "\u200B";

    private readonly Kit _kit;
    private readonly TextBlock _text = EffectKit.Quiet(new TextBlock { Text = Nothing });
    private readonly DispatcherQueueTimer _timer;
    private int _word, _length;
    private bool _erases;

    /// <summary>Creates it without words.</summary>
    public LiteTypewriter()
    {
        _timer = DispatcherQueue.CreateTimer();
        _timer.IsRepeating = false;
        _timer.Tick += (_, _) => Type();
        Loaded += (_, _) => Start();
        Kit.Gone(this, _timer.Stop);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The words, one after the other.</summary>
    public IReadOnlyList<string> Words { get => (IReadOnlyList<string>)GetValue(WordsProperty); set => SetValue(WordsProperty, value); }

    /// <summary>Seconds for one letter. Erasing takes half of it.</summary>
    public double LetterDuration { get => (double)GetValue(LetterDurationProperty); set => SetValue(LetterDurationProperty, value); }

    /// <summary>Seconds a finished word stays.</summary>
    public double Pause { get => (double)GetValue(PauseProperty); set => SetValue(PauseProperty, value); }

    /// <summary>Starts again after the last one. Without it, the last one stays.</summary>
    public bool Loops { get => (bool)GetValue(LoopsProperty); set => SetValue(LoopsProperty, value); }

    /// <summary>Shows a line that blinks after the last letter.</summary>
    public bool ShowsCursor { get => (bool)GetValue(ShowsCursorProperty); set => SetValue(ShowsCursorProperty, value); }

    private void Update()
    {
        Rectangle? cursor = null;
        if (ShowsCursor)
        {
            cursor = new Rectangle { Width = 2, Fill = _kit.Brush("LiteLink"), Margin = new Thickness(1, 2, 0, 2) };
            Kit.Animate(cursor, cursor, "Opacity", new DoubleAnimation { From = 1, To = 0, AutoReverse = true, Duration = TimeSpan.FromMilliseconds(550) });
        }
        Content = Kit.Row(0, _kit.Host(_text), cursor);
    }

    private void Start()
    {
        AutomationProperties.SetName(this, string.Join(", ", Words));
        _timer.Stop();
        (_word, _length, _erases) = (0, 0, false);
        if (Words.Count == 0 || !IsLoaded || !Kit.Moves) _text.Text = Words.Count == 0 ? Nothing : Words[0];
        else Type();
    }

    private void Type()
    {
        string word = Words[_word];
        _text.Text = word[.._length] + Nothing;
        double wait = _erases ? LetterDuration / 2 : LetterDuration;
        if (!_erases && _length >= word.Length)
        {
            if (Words.Count == 1 || (!Loops && _word == Words.Count - 1)) return;
            _erases = true;
            wait = Pause;
            _length = word.Length;
        }
        else if (_erases && _length == 0)
        {
            _erases = false;
            _word = (_word + 1) % Words.Count;
        }
        else _length += _erases ? -1 : 1;
        _timer.Interval = TimeSpan.FromSeconds(Math.Max(wait, 0.01));
        _timer.Start();
    }
}
