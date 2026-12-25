using System;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Text that turns into a field when people click it. Enter or the check saves, the cross or Escape brings the old text back.
/// The text has the FontSize and FontWeight of the control, so a heading stays a heading while it is edited.
/// </summary>
public sealed partial class LiteInlineEdit : UserControl
{
    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteInlineEdit, string>(nameof(Label), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteInlineEdit, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="PlaceholderText"/>.</summary>
    public static readonly DependencyProperty PlaceholderTextProperty = Property<LiteInlineEdit, string>(nameof(PlaceholderText), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsRequired"/>.</summary>
    public static readonly DependencyProperty IsRequiredProperty = Property<LiteInlineEdit, bool>(nameof(IsRequired), false, _ => { });

    private readonly Kit _kit;
    private readonly TextBox _box = InputParts.Bare(new TextBox { Padding = new Thickness(8, 4, 8, 4), VerticalAlignment = VerticalAlignment.Center });
    private readonly Border _buttons = new();
    private readonly Border _field = new() { Visibility = Visibility.Collapsed };
    private readonly Border _reader = new();
    private readonly TextBlock _problem;
    private bool _isEditing;
    private bool _isSaving;

    /// <summary>Creates it without text.</summary>
    public LiteInlineEdit()
    {
        _kit = new Kit(this, Update);
        _problem = _kit.Text("", "ChatCaptionDanger");
        _field.Child = Kit.Columns("*,Auto", 0, _box, _buttons);
        _box.PreviewKeyDown += async (_, e) =>
        {
            if (e.Key is not (VirtualKey.Enter or VirtualKey.Escape)) return;
            e.Handled = true;
            if (e.Key == VirtualKey.Escape) Close();
            else await SaveText();
        };
        Content = Kit.Column(4, _reader, _field, _problem);
        _kit.Update();
    }

    /// <summary>The person saved another text, and <see cref="Save"/> said that it worked. <see cref="Text"/> has it.</summary>
    public event EventHandler? TextChanged;

    /// <summary>What the text is, such as "Project name".</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <summary>The text that is saved.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>What stands there while the text is empty.</summary>
    public string PlaceholderText { get => (string)GetValue(PlaceholderTextProperty); set => SetValue(PlaceholderTextProperty, value); }

    /// <summary>An empty text is not saved: the old one comes back.</summary>
    public bool IsRequired { get => (bool)GetValue(IsRequiredProperty); set => SetValue(IsRequiredProperty, value); }

    /// <summary>Saves the text and says if that worked. The field waits for it, and stays open when it did not.</summary>
    public Func<string, Task<bool>> Save { get; set; } = _ => Task.FromResult(true);

    private void Open()
    {
        _isEditing = true;
        _box.Text = Text;
        _kit.Update();
        _box.Focus(FocusState.Programmatic);
        _box.SelectAll();
    }

    private void Close()
    {
        if (_isSaving) return;
        _isEditing = false;
        _problem.Show("");
        _kit.Update();
        ((Control)_reader.Child).Focus(FocusState.Programmatic);
    }

    private async Task SaveText()
    {
        string next = _box.Text.Trim();
        if (_isSaving) return;
        if (next == Text || (IsRequired && next.Length == 0))
        {
            Close();
            return;
        }
        _isSaving = true;
        _problem.Show("");
        _kit.Update();
        this.Announce(LiteInputLabels.Current.Saving);
        bool worked = false;
        try
        {
            worked = await Save(next);
        }
        finally
        {
            _isSaving = false;
            if (worked)
            {
                Text = next;
                Close();
                TextChanged?.Invoke(this, EventArgs.Empty);
            }
            else
            {
                _problem.Show(LiteInputLabels.Current.NotSaved);
                _kit.Update();
                _box.Focus(FocusState.Programmatic);
                this.Announce(LiteInputLabels.Current.NotSaved);
            }
        }
    }

    private void Update()
    {
        var words = LiteInputLabels.Current;
        _reader.Visibility = Shown(!_isEditing);
        _field.Visibility = Shown(_isEditing);
        if (!_isEditing)
        {
            var text = _kit.Text(Text.Length > 0 ? Text : PlaceholderText, "ChatText", Text.Length > 0 ? null : "LiteFgMuted");
            text.FontSize = FontSize;
            text.FontWeight = FontWeight;
            text.LineHeight = 0;
            var button = _kit.RowButton(Kit.Row(8, text, IsEnabled ? _kit.Icon("\uE70F", size: 14) : null), Kit.Join(words.Edit(Label), Text), Open);
            button.HorizontalAlignment = HorizontalAlignment.Left;
            _reader.Child = button;
            return;
        }
        _kit.Edge(this, _field, true, _problem.Visibility == Visibility.Visible, 2);
        _box.FontSize = FontSize;
        _box.FontWeight = FontWeight;
        _box.IsReadOnly = _isSaving;
        AutomationProperties.SetName(_box, Label);
        _buttons.Child = _isSaving ? new Border { Width = 32, Child = _kit.Spinner() }
            : Kit.Row(0, _kit.IconButton(Kit.Close, words.Cancel, Close), _kit.IconButton(Kit.Check, words.Save, async () => await SaveText()));
    }
}
