import LiteDS
import LiteDSComponents
import SwiftUI

/// An invoice in ``LiteBillingHistoryBlock``. Write `amount` the way your readers do, such as "$144.00".
public struct LiteInvoice: Identifiable {
  public enum Status: Hashable, Sendable {
    case paid, failed, refunded
  }

  public var id: String
  public var year: String
  public var date: String
  public var details: String
  public var amount: String
  public var status: Status

  public init(id: String, year: String, date: String, details: String, amount: String, status: Status = .paid) {
    self.id = id
    self.year = year
    self.date = date
    self.details = details
    self.amount = amount
    self.status = status
  }
}

/// The words of ``LiteBillingHistoryBlock``. The defaults are an example: replace them with your own.
public struct LiteBillingHistoryContent {
  public var title = "Billing history"
  public var next = "Next payment: $144.00 on 1 January 2027"
  public var year = "Year"
  public var statuses: [LiteInvoice.Status: String] = [.paid: "Paid", .failed: "Failed", .refunded: "Refunded"]
  public var download: (_ date: String) -> String = { "Download the invoice of \($0)" }
  public var retry = "Pay now"
  public var retryFor: (_ date: String) -> String = { "Pay now, invoice of \($0)" }
  public var invoices = [
    LiteInvoice(id: "2612", year: "2026", date: "1 December 2026", details: "Team, 12 seats", amount: "$144.00", status: .failed),
    LiteInvoice(id: "2611", year: "2026", date: "1 November 2026", details: "Team, 12 seats", amount: "$144.00"),
    LiteInvoice(id: "2610", year: "2026", date: "1 October 2026", details: "Team, 10 seats", amount: "$120.00"),
    LiteInvoice(id: "2512", year: "2025", date: "1 December 2025", details: "Team, 8 seats", amount: "$96.00", status: .refunded),
    LiteInvoice(id: "2511", year: "2025", date: "1 November 2025", details: "Team, 8 seats", amount: "$96.00"),
  ]

  public init() {
    #if os(macOS)
    title = "Billing History"
    retry = "Pay Now…"
    #endif
  }
}

/// Past invoices by year with a download for each, the next payment, and a way to pay one that failed.
public struct LiteBillingHistoryBlock: View {
  @State private var picked: String?
  let content: LiteBillingHistoryContent
  let onDownload: (_ invoiceID: String) -> Void
  let onRetry: (_ invoiceID: String) -> Void

  public init(
    content: LiteBillingHistoryContent = LiteBillingHistoryContent(),
    onDownload: @escaping (_ invoiceID: String) -> Void,
    onRetry: @escaping (_ invoiceID: String) -> Void
  ) {
    self.content = content
    self.onDownload = onDownload
    self.onRetry = onRetry
  }

  /// The years there are invoices of, each once, in the order of the invoices.
  static func years(of invoices: [LiteInvoice]) -> [String] {
    invoices.reduce(into: []) { years, invoice in
      if !years.contains(invoice.year) { years.append(invoice.year) }
    }
  }

  public var body: some View {
    let years = Self.years(of: content.invoices)
    let year = picked ?? years.first ?? ""
    Form {
      LiteSection(footer: content.next) {
        if years.count > 1 {
          Picker(content.year, selection: Binding { year } set: { picked = $0 }) {
            ForEach(years, id: \.self) { Text($0).tag($0) }
          }
          .labelsHidden()
          .litePicker(.segmented)
        }
        ForEach(content.invoices.filter { $0.year == year }, content: row)
      }
    }
    .settingsForm(content.title)
  }

  private func row(_ invoice: LiteInvoice) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        RowText(title: invoice.date, details: "\(invoice.details) · \(invoice.amount)")
        HStack(spacing: LiteTokens.Space.s2) {
          status(invoice)
          if invoice.status == .failed {
            Button(content.retry) { onRetry(invoice.id) }
              .buttonStyle(.lite(.tinted))
              .controlSize(.small)
              .accessibilityLabel(content.retryFor(invoice.date))
          }
        }
      }
      Button {
        onDownload(invoice.id)
      } label: {
        Image(systemName: "arrow.down.circle").frame(minWidth: LiteTokens.Space.s5)
      }
      .buttonStyle(.lite(.plain))
      .accessibilityLabel(content.download(invoice.date))
      .help(content.download(invoice.date))
    }
  }

  private func status(_ invoice: LiteInvoice) -> some View {
    let text = content.statuses[invoice.status] ?? ""
    return switch invoice.status {
    case .paid: StatusPill(text: text, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
    case .failed: StatusPill(text: text, color: LiteTokens.Color.danger, background: LiteTokens.Color.dangerSubtle)
    case .refunded: StatusPill(text: text, color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
    }
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
    #endif
  }
}

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}
