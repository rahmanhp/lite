using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.Web.WebView2.Core;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The width a page is shown at.</summary>
public enum LiteWebDevice
{
    /// <summary>All the room there is.</summary>
    Desktop,

    /// <summary>768 wide.</summary>
    Tablet,

    /// <summary>375 wide.</summary>
    Phone,
}

/// <summary>Where the page of a <see cref="LiteWebPreview"/> is.</summary>
public enum LiteWebPreviewStatus
{
    /// <summary>The page can be shown.</summary>
    Ready,

    /// <summary>The page is still being built.</summary>
    Loading,

    /// <summary>The page could not be built.</summary>
    Error,
}

/// <summary>
/// A page the assistant built, running in a small browser: an address, back, forward, reload, and a switch between the widths
/// of a desktop, a tablet and a phone. Nothing it stores is kept. It needs the WebView2 Runtime, which is part of Windows 11.
/// Give it a height.
/// </summary>
public sealed partial class LiteWebPreview : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteWebPreview, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Source"/>.</summary>
    public static readonly DependencyProperty SourceProperty = Property<LiteWebPreview, Uri>(nameof(Source), null, c => c.OnPageChanged());

    /// <summary>Identifies <see cref="Html"/>.</summary>
    public static readonly DependencyProperty HtmlProperty = Property<LiteWebPreview, string>(nameof(Html), null, c => c.OnPageChanged());

    /// <summary>Identifies <see cref="Address"/>.</summary>
    public static readonly DependencyProperty AddressProperty = Property<LiteWebPreview, string>(nameof(Address), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LiteWebPreview, LiteWebPreviewStatus>(nameof(Status), LiteWebPreviewStatus.Ready, c => c.OnStatusChanged());

    /// <summary>Identifies <see cref="Device"/>.</summary>
    public static readonly DependencyProperty DeviceProperty = Property<LiteWebPreview, LiteWebDevice>(nameof(Device), LiteWebDevice.Desktop, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSwitchDevice"/>.</summary>
    public static readonly DependencyProperty CanSwitchDeviceProperty = Property<LiteWebPreview, bool>(nameof(CanSwitchDevice), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanChangeAddress"/>.</summary>
    public static readonly DependencyProperty CanChangeAddressProperty = Property<LiteWebPreview, bool>(nameof(CanChangeAddress), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteWebPreview, bool>(nameof(CanOpen), false, c => c._kit.Changed());

    /// <summary>The switch between the widths needs this much room.</summary>
    private const double Wide = 560;

    private readonly Kit _kit;
    private WebView2? _web;
    private Task? _start;
    private bool _isLoading, _hasFailed, _isWide = true;

    /// <summary>Creates a preview without a page.</summary>
    public LiteWebPreview()
    {
        _kit = new Kit(this, Update);
        SizeChanged += (_, e) =>
        {
            bool isWide = e.NewSize.Width >= Wide;
            if (isWide == _isWide) return;
            _isWide = isWide;
            _kit.Update();
        };
        Loaded += (_, _) => Load();
        _kit.Update();
    }

    /// <summary>The person typed another address and pressed Enter.</summary>
    public event EventHandler<string>? AddressEntered;

    /// <summary>The person picked another width. <see cref="Device"/> has the new value.</summary>
    public event EventHandler? DeviceChanged;

    /// <summary>The person pressed Open in the browser.</summary>
    public event EventHandler? OpenClick;

    /// <summary>What the page is, for Narrator.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>The address of the page.</summary>
    public Uri? Source { get => (Uri?)GetValue(SourceProperty); set => SetValue(SourceProperty, value); }

    /// <summary>The page itself, when it has no address. It gets no cookies or storage.</summary>
    public string? Html { get => (string?)GetValue(HtmlProperty); set => SetValue(HtmlProperty, value); }

    /// <summary>The text of the address bar. <see cref="Source"/> when it is empty.</summary>
    public string? Address { get => (string?)GetValue(AddressProperty); set => SetValue(AddressProperty, value); }

    /// <summary>The page only runs when it is ready.</summary>
    public LiteWebPreviewStatus Status { get => (LiteWebPreviewStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>The width of the page.</summary>
    public LiteWebDevice Device { get => (LiteWebDevice)GetValue(DeviceProperty); set => SetValue(DeviceProperty, value); }

    /// <summary>Shows the switch between the widths, where there is room.</summary>
    public bool CanSwitchDevice { get => (bool)GetValue(CanSwitchDeviceProperty); set => SetValue(CanSwitchDeviceProperty, value); }

    /// <summary>Lets people type another address.</summary>
    public bool CanChangeAddress { get => (bool)GetValue(CanChangeAddressProperty); set => SetValue(CanChangeAddressProperty, value); }

    /// <summary>Shows Open in the browser.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    private void OnPageChanged()
    {
        _hasFailed = false;
        _kit.Changed();
        if (IsLoaded) Load();
    }

    private void OnStatusChanged()
    {
        _kit.Changed();
        if (Status == LiteWebPreviewStatus.Loading) this.Announce(Kit.Words.Loading);
        if (Status == LiteWebPreviewStatus.Error) this.Announce(Kit.Words.PageFailed);
        if (IsLoaded) Load();
    }

    private async void Load()
    {
        if (Status != LiteWebPreviewStatus.Ready || (Source is null && string.IsNullOrEmpty(Html))) return;
        try
        {
            _web ??= new WebView2();
            _kit.Update();
            await (_start ??= Start(_web));
            Set(isLoading: true, hasFailed: false);
            if (Source is { } source) _web.CoreWebView2.Navigate(source.AbsoluteUri);
            else _web.CoreWebView2.NavigateToString(Html ?? "");
        }
        catch (Exception)
        {
            // The WebView2 Runtime is missing, or the address is no address.
            Set(isLoading: false, hasFailed: true);
        }
    }

    private async Task Start(WebView2 web)
    {
        string folder = Path.Combine(Path.GetTempPath(), "LiteDS.WebPreview");
        var environment = await CoreWebView2Environment.CreateWithOptionsAsync("", folder, new CoreWebView2EnvironmentOptions());
        var options = environment.CreateCoreWebView2ControllerOptions();
        options.IsInPrivateModeEnabled = true;
        await web.EnsureCoreWebView2Async(environment, options);
        web.CoreWebView2.NavigationStarting += (_, _) => Set(isLoading: true, hasFailed: false);
        web.CoreWebView2.NavigationCompleted += (_, e) =>
        {
            // A newer address took over: the page did not fail.
            if (e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled) Set(isLoading: false, hasFailed: !e.IsSuccess);
        };
        web.CoreWebView2.HistoryChanged += (_, _) => _kit.Update();
    }

    private void Set(bool isLoading, bool hasFailed)
    {
        if (hasFailed && !_hasFailed) this.Announce(Kit.Words.PageFailed);
        _isLoading = isLoading;
        _hasFailed = hasFailed;
        _kit.Update();
    }

    private void Update()
    {
        bool hasFailed = Status == LiteWebPreviewStatus.Error || (Status == LiteWebPreviewStatus.Ready && _hasFailed);
        bool isLoading = !hasFailed && (Status == LiteWebPreviewStatus.Loading || _isLoading);
        var page = new Grid { Background = _kit.Brush("LiteSurface"), MinHeight = 160, CornerRadius = new CornerRadius(0, 0, 7, 7) };
        if (_web is not null)
        {
            // Stays in the tree while it is hidden, because it stops when it leaves.
            AutomationProperties.SetName(_web, Title);
            _web.Visibility = Shown(!hasFailed && Status == LiteWebPreviewStatus.Ready);
            _web.MaxWidth = Device switch { LiteWebDevice.Tablet => 768, LiteWebDevice.Phone => 375, _ => double.PositiveInfinity };
            page.Children.Add(_kit.Host(_web));
        }
        if (hasFailed) page.Children.Add(Failure());
        if (isLoading)
        {
            var bar = new ProgressBar { IsIndeterminate = true, VerticalAlignment = VerticalAlignment.Top };
            AutomationProperties.SetName(bar, Kit.Words.Loading);
            page.Children.Add(bar);
        }
        Content = Kit.Say(_kit.Card(Kit.Rows("Auto,Auto,*", Bar(), _kit.Line(), page), 0), Title);
    }

    private StackPanel Failure()
    {
        var mark = _kit.Mark(LiteWorkStatus.Error, 32);
        mark.Margin = new Thickness(0, 0, 0, 8);
        var title = _kit.Text(Kit.Words.PageFailed, "ChatStrong");
        var hint = _kit.Text(Kit.Words.PageFailedHint, "ChatCaption");
        title.HorizontalAlignment = hint.HorizontalAlignment = HorizontalAlignment.Center;
        title.TextAlignment = hint.TextAlignment = TextAlignment.Center;
        var failure = Kit.Column(4, mark, title, hint);
        failure.MaxWidth = 280;
        failure.VerticalAlignment = VerticalAlignment.Center;
        failure.Padding = new Thickness(24);
        return failure;
    }

    private Grid Bar()
    {
        var core = _web?.CoreWebView2;
        var move = Kit.Row(0,
            _kit.IconButton("\uE72B", Kit.Words.Back, () => core?.GoBack(), core?.CanGoBack == true),
            _kit.IconButton("\uE72A", Kit.Words.Forward, () => core?.GoForward(), core?.CanGoForward == true),
            _kit.IconButton("\uE72C", Kit.Words.Reload, Load, Status == LiteWebPreviewStatus.Ready));
        var right = Kit.Row(4);
        if (CanSwitchDevice && _isWide)
        {
            right.Children.Add(DeviceButton(LiteWebDevice.Desktop, "\uE7F4", Kit.Words.Desktop));
            right.Children.Add(DeviceButton(LiteWebDevice.Tablet, "\uE70A", Kit.Words.Tablet));
            right.Children.Add(DeviceButton(LiteWebDevice.Phone, "\uE8EA", Kit.Words.Phone));
        }
        if (CanOpen) right.Children.Add(_kit.IconButton("\uE8A7", Kit.Words.OpenInBrowser, () => OpenClick?.Invoke(this, EventArgs.Empty)));
        var bar = Kit.Columns("Auto,*,Auto", 4, move, AddressBar(), right);
        bar.Padding = new Thickness(4);
        return bar;
    }

    private Control AddressBar()
    {
        var box = _kit.Keep(new TextBox
        {
            Text = string.IsNullOrEmpty(Address) ? Source?.AbsoluteUri ?? "" : Address,
            IsReadOnly = !CanChangeAddress,
            IsSpellCheckEnabled = false,
            VerticalAlignment = VerticalAlignment.Center,
        });
        AutomationProperties.SetName(box, Kit.Words.Address);
        box.KeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Enter || !CanChangeAddress) return;
            e.Handled = true;
            AddressEntered?.Invoke(this, box.Text.Trim());
        };
        return box;
    }

    private ToggleButton DeviceButton(LiteWebDevice device, string glyph, string name)
    {
        var button = _kit.Keep(new ToggleButton
        {
            Content = new FontIcon { Glyph = glyph, FontSize = 14 },
            Width = 32,
            Height = 32,
            Padding = new Thickness(0),
            IsChecked = Device == device,
        });
        button.Describe(name);
        button.Click += (_, _) =>
        {
            bool isNew = Device != device;
            Device = device;
            if (isNew) DeviceChanged?.Invoke(this, EventArgs.Empty);
            else button.IsChecked = true;
        };
        return button;
    }
}
