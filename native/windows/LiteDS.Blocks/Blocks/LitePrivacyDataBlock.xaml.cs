using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LitePrivacyDataBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePrivacyDataWords
{
    public string Heading { get; set; } = "Privacy and data";
    public string Statistics { get; set; } = "Usage statistics";
    public string StatisticsDetails { get; set; } = "Helps us find what is slow or broken.";
    public string Tips { get; set; } = "Personal tips";
    public string TipsDetails { get; set; } = "Suggestions based on how you use the app.";
    public string Download { get; set; } = "Download your data";
    public string DownloadDetails { get; set; } = "We email you a link when the file is ready, usually within an hour.";
    public IReadOnlyList<string> Parts { get; set; } = ["Profile", "Projects", "Comments"];
    public string Request { get; set; } = "Request download";
    public string Requested { get; set; } = "We are preparing your file. The link goes to ana@example.com.";
    public string Delete { get; set; } = "Delete account";
    public string DeleteDetails { get; set; } = "Your account closes now and your data is erased after 30 days.";
    public string DeleteAction { get; set; } = "Delete…";
    public string Question { get; set; } = "Delete your account?";
    public string QuestionText { get; set; } = "You have 30 days to sign in and undo it. After that, your data is gone for good.";
    public string Confirm { get; set; } = "Delete";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>Switches for optional data, a download of your own data, and closing the account.</summary>
public sealed partial class LitePrivacyDataBlock : UserControl
{
    private bool _isReady;
    private bool _isRequested;

    public LitePrivacyDataBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person changed a switch: <see cref="SendsStatistics"/> and <see cref="ShowsTips"/> have the new values.</summary>
    public event EventHandler? SettingsChanged;

    /// <summary>The person wants these parts of their data. Set <see cref="IsRequested"/> once the file is on its way.</summary>
    public event EventHandler<IReadOnlyList<string>>? RequestClick;

    /// <summary>The person confirmed: close the account.</summary>
    public event EventHandler? Deleted;

    /// <summary>Set it before the block is shown.</summary>
    public LitePrivacyDataWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public bool SendsStatistics { get; set; }

    /// <summary>Set it before the block is shown.</summary>
    public bool ShowsTips { get; set; }

    /// <summary>A download is on its way.</summary>
    public bool IsRequested
    {
        get => _isRequested;
        set
        {
            _isRequested = value;
            Update();
        }
    }

    /// <summary>Opens the question before the deletion. Enter cancels: the safe answer is the default one.</summary>
    public async Task AskAsync()
    {
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Words.Question,
            Content = new TextBlock { Text = Words.QuestionText, TextWrapping = TextWrapping.Wrap },
            PrimaryButtonText = Words.Confirm,
            CloseButtonText = Words.Cancel,
            DefaultButton = ContentDialogButton.Close,
        };
        if (await dialog.ShowAsync() == ContentDialogResult.Primary) Deleted?.Invoke(this, EventArgs.Empty);
    }

    private IReadOnlyList<string> Chosen =>
        Parts.Children.OfType<CheckBox>().Where(box => box.IsChecked == true).Select(box => (string)box.Content).ToList();

    private void Fill()
    {
        _isReady = false;
        StatisticsSwitch.IsOn = SendsStatistics;
        TipsSwitch.IsOn = ShowsTips;
        if (Parts.Children.Count == 0)
        {
            foreach (string part in Words.Parts)
            {
                var box = new CheckBox { Content = part, IsChecked = true };
                box.Click += (_, _) => Update();
                Parts.Children.Add(box);
            }
        }
        _isReady = true;
        Update();
    }

    private void Update()
    {
        RequestButton.IsEnabled = Chosen.Count > 0;
        RequestButton.Visibility = IsRequested ? Visibility.Collapsed : Visibility.Visible;
        RequestedText.Visibility = IsRequested ? Visibility.Visible : Visibility.Collapsed;
        RequestedText.Text = IsRequested ? Words.Requested : "";
    }

    private void OnChange(object sender, RoutedEventArgs e)
    {
        if (!_isReady) return;
        SendsStatistics = StatisticsSwitch.IsOn;
        ShowsTips = TipsSwitch.IsOn;
        SettingsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnRequest(object sender, RoutedEventArgs e) => RequestClick?.Invoke(this, Chosen);

    private async void OnDelete(object sender, RoutedEventArgs e) => await AskAsync();
}
