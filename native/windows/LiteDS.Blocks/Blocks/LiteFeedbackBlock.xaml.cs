using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteFeedbackBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteFeedbackWords
{
    /// <summary>{0} is how many are done and {1} how many there are.</summary>
    public string Progress { get; set; } = "Exporting {0} of {1} notes…";

    /// <summary>{0} is how many there are.</summary>
    public string Done { get; set; } = "{0} notes exported";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>Progress while something runs, with the time that is left and a way to stop, and a message when something is ready.</summary>
public sealed partial class LiteFeedbackBlock : UserControl
{
    private int _done;
    private int _total;

    public LiteFeedbackBlock()
    {
        InitializeComponent();
        Loading += (_, _) => Update();
    }

    public event EventHandler? CancelClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteFeedbackWords Words { get; set; } = new();

    /// <summary>How many are done.</summary>
    public int Done
    {
        get => _done;
        set
        {
            _done = value;
            Update();
        }
    }

    /// <summary>How many there are.</summary>
    public int Total
    {
        get => _total;
        set
        {
            _total = value;
            Update();
        }
    }

    /// <summary>Such as "About 10 seconds left"; leave it empty when you can't tell.</summary>
    public string TimeLeft { get => TimeText.Text; set => TimeText.Text = value; }

    /// <summary>Says that something is ready, such as "Export complete" and "2 notes saved to Documents."</summary>
    public void ShowMessage(string title, string message)
    {
        Finished.Title = title;
        Finished.Message = message;
        Finished.IsOpen = true;
    }

    private void Update()
    {
        bool runs = _done < _total;
        Bar.Maximum = Math.Max(_total, 1);
        Bar.Value = _done;
        ProgressText.Text = runs ? string.Format(Words.Progress, _done, _total) : string.Format(Words.Done, _total);
        Running.Visibility = runs ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnCancel(object sender, RoutedEventArgs e) => CancelClick?.Invoke(this, EventArgs.Empty);
}
