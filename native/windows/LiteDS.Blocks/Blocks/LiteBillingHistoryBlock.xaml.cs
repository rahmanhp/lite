using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How a <see cref="LiteInvoice"/> ended.</summary>
public enum LiteInvoiceStatus
{
    Paid,
    Failed,
    Refunded,
}

/// <summary>An invoice in <see cref="LiteBillingHistoryBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="year">The group it is in.</param>
/// <param name="date">The day of the invoice.</param>
/// <param name="details">What it is for.</param>
/// <param name="amount">Written the way your readers do, such as "$144.00".</param>
/// <param name="status">How it ended.</param>
public sealed class LiteInvoice(
    string id,
    string year,
    string date,
    string details,
    string amount,
    LiteInvoiceStatus status = LiteInvoiceStatus.Paid)
{
    public string Id { get; } = id;
    public string Year { get; } = year;
    public string Date { get; } = date;
    public string Details { get; } = details;
    public string Amount { get; } = amount;
    public LiteInvoiceStatus Status { get; } = status;
    public bool IsPaid => Status == LiteInvoiceStatus.Paid;
    public bool IsFailed => Status == LiteInvoiceStatus.Failed;
    public bool IsRefunded => Status == LiteInvoiceStatus.Refunded;
}

/// <summary>The words of <see cref="LiteBillingHistoryBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteBillingHistoryWords
{
    public string Heading { get; set; } = "Billing history";
    public string Text { get; set; } = "Next payment: $144.00 on 1 January 2027";
    public string Year { get; set; } = "Year";
    public string Paid { get; set; } = "Paid";
    public string Failed { get; set; } = "Failed";
    public string Refunded { get; set; } = "Refunded";

    /// <summary>{0} is the date of the invoice.</summary>
    public string Download { get; set; } = "Download the invoice of {0}";
    public string Retry { get; set; } = "Pay now";

    /// <summary>{0} is the date of the invoice. Narrator reads it for the button.</summary>
    public string RetryFor { get; set; } = "Pay now, invoice of {0}";
    public IReadOnlyList<LiteInvoice> Invoices { get; set; } =
    [
        new("2612", "2026", "1 December 2026", "Team, 12 seats", "$144.00", LiteInvoiceStatus.Failed),
        new("2611", "2026", "1 November 2026", "Team, 12 seats", "$144.00"),
        new("2610", "2026", "1 October 2026", "Team, 10 seats", "$120.00"),
        new("2512", "2025", "1 December 2025", "Team, 8 seats", "$96.00", LiteInvoiceStatus.Refunded),
        new("2511", "2025", "1 November 2025", "Team, 8 seats", "$96.00"),
    ];
}

/// <summary>Past invoices by year with a download for each, the next payment, and a way to pay one that failed.</summary>
public sealed partial class LiteBillingHistoryBlock : UserControl
{
    public LiteBillingHistoryBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person downloads the invoice with this id.</summary>
    public event EventHandler<string>? DownloadClick;

    /// <summary>The person pays the invoice with this id again.</summary>
    public event EventHandler<string>? RetryClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteBillingHistoryWords Words { get; set; } = new();

    private void Fill()
    {
        if (Years.Items.Count > 0) return;
        foreach (string year in Words.Invoices.Select(invoice => invoice.Year).Distinct())
        {
            Years.Items.Add(new SelectorBarItem { Text = year });
        }
        Years.SelectedItem = Years.Items.FirstOrDefault();
    }

    private void OnYear(SelectorBar sender, SelectorBarSelectionChangedEventArgs args) =>
        List.ItemsSource = Words.Invoices.Where(invoice => invoice.Year == sender.SelectedItem?.Text).ToList();

    private void OnPill(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        if (text.DataContext is not LiteInvoice invoice) return;
        text.Text = invoice.IsPaid ? Words.Paid : invoice.IsFailed ? Words.Failed : Words.Refunded;
    }

    private void OnRetryLoaded(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        button.Content = Words.Retry;
        if (button.DataContext is LiteInvoice invoice) AutomationProperties.SetName(button, string.Format(Words.RetryFor, invoice.Date));
    }

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteInvoice invoice) return;
        string name = string.Format(Words.Download, invoice.Date);
        AutomationProperties.SetName(sender, name);
        ToolTipService.SetToolTip(sender, name);
    }

    private void OnRetry(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteInvoice invoice) RetryClick?.Invoke(this, invoice.Id);
    }

    private void OnDownload(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteInvoice invoice) DownloadClick?.Invoke(this, invoice.Id);
    }
}
