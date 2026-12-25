#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One part of the text in ``LiteDocumentReviewBlock``.
public struct LiteReviewPart: Identifiable, Sendable {
  public var id: String
  public var text: String
  /// the words of `text` that people talk about.
  public var quote: String?
  public var comments: [LiteComment]
  public var isResolved: Bool

  public init(id: String, text: String, quote: String? = nil, comments: [LiteComment] = [], isResolved: Bool = false) {
    self.id = id
    self.text = text
    self.quote = quote
    self.comments = comments
    self.isResolved = isResolved
  }

  /// The example text.
  public static var examples: [LiteReviewPart] {
    let dina = LitePerson(id: "dina", name: "Dina Kusuma")
    let bima = LitePerson(id: "bima", name: "Bima Surya")
    let nadia = LitePerson(id: "nadia", name: "Nadia Lestari")
    return [
      LiteReviewPart(id: "intro", text: "This page says how we work with partners. It is short on purpose."),
      LiteReviewPart(
        id: "pay",
        text: "We pay partners 20% of the first year. The money arrives within 30 days after the customer has paid.",
        quote: "within 30 days",
        comments: [
          LiteComment(id: "1", author: nadia, text: "Two partners asked for 14 days. Can we do that?", time: "Yesterday"),
          LiteComment(id: "2", author: bima, text: "Yes, the new bank runs payments every week.", time: "9:20"),
        ]
      ),
      LiteReviewPart(
        id: "name",
        text: "Partners may use our name and logo on their site, as long as the logo stays as it is.",
        quote: "name and logo",
        comments: [LiteComment(id: "3", author: dina, text: "Let us link to the logo files here.", time: "10:05", isMine: true)]
      ),
      LiteReviewPart(id: "end", text: "Both sides can stop at any time. What has been earned until then is still paid."),
    ]
  }
}

/// The words of ``LiteDocumentReviewBlock``. The defaults are an example: replace them with your own.
public struct LiteDocumentReviewContent {
  public var title = "Terms for Partners"
  public var waiting = "Waits for your OK"
  public var approved = "Approved by you"
  public var approve = "Approve"
  public var undo = "Take It Back"
  public var side = "Review"
  public var comments = "Comments"
  public var versions = "Versions"
  public var now = "Now"
  public var open: (_ count: Int) -> String = { $0 == 1 ? "1 open" : "\($0) open" }
  public var people: [LitePresence] = [
    .init(.init(id: "dina", name: "Dina Kusuma")),
    .init(.init(id: "nadia", name: "Nadia Lestari")),
  ]
  public var history: [LiteVersion] = [
    .init(
      id: "v4",
      time: "9:20", day: "Today",
      authors: [.init(id: "bima", name: "Bima Surya")],
      summary: "Shorter part about stopping"
    ),
    .init(
      id: "v3",
      time: "15:10",
      day: "Yesterday",
      authors: [.init(id: "nadia", name: "Nadia Lestari"), .init(id: "dina", name: "Dina Kusuma")],
      name: "Sent to partners",
      summary: "New part about the logo"
    ),
    .init(
      id: "v2",
      time: "11:42", day: "Yesterday",
      authors: [.init(id: "nadia", name: "Nadia Lestari")],
      summary: "20% instead of 15%"
    ),
    .init(id: "v1", time: "10:00", day: "Monday", authors: [.init(id: "dina", name: "Dina Kusuma")], name: "First draft"),
  ]

  public init() {}
}

/// A text to agree on: marked passages, the talk about each one beside it, older versions, and one clear yes.
public struct LiteDocumentReviewBlock: View {
  @State private var active: String?
  @State private var showsVersions = false
  @State private var version: String?
  @Binding var parts: [LiteReviewPart]
  @Binding var isApproved: Bool
  let me: LitePerson
  let content: LiteDocumentReviewContent
  let onRestore: (_ versionID: String) -> Void

  /// - Parameters:
  ///   - parts: start with ``LiteReviewPart/examples``.
  ///   - me: the person who looks.
  public init(
    parts: Binding<[LiteReviewPart]>,
    isApproved: Binding<Bool>,
    me: LitePerson,
    content: LiteDocumentReviewContent = LiteDocumentReviewContent(),
    onRestore: @escaping (_ versionID: String) -> Void
  ) {
    _parts = parts
    _isApproved = isApproved
    self.me = me
    self.content = content
    self.onRestore = onRestore
  }

  public var body: some View {
    HStack(spacing: 0) {
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          HStack(spacing: LiteTokens.Space.s3) {
            StatusPill(
              text: isApproved ? content.approved : content.waiting,
              color: isApproved ? LiteTokens.Color.success : LiteTokens.Color.warning,
              background: isApproved ? LiteTokens.Color.successSubtle : LiteTokens.Color.warningSubtle
            )
            Spacer()
            LitePresenceBar(content.people)
            Button(isApproved ? content.undo : content.approve) { isApproved.toggle() }
              .buttonStyle(.lite(isApproved ? .bordered : .filled))
          }
          Text(content.title).font(.title.weight(.semibold)).accessibilityAddTraits(.isHeader)
          ForEach(parts, content: paragraph)
        }
        .padding(LiteTokens.Space.s6)
        .frame(maxWidth: 640)
        .frame(maxWidth: .infinity)
      }
      Divider().overlay(LiteTokens.Color.line)
      side.frame(width: 300)
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  /// The text with its passage marked. A press on it goes to the talk about it.
  @ViewBuilder
  private func paragraph(_ part: LiteReviewPart) -> some View {
    let text = Text(Self.marked(part, isActive: active == part.id)).font(.body).lineSpacing(4)
    if part.quote == nil {
      text
    } else {
      Button {
        active = part.id
        showsVersions = false
      } label: {
        text.multilineTextAlignment(.leading).contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityAddTraits(active == part.id ? .isSelected : [])
    }
  }

  static func marked(_ part: LiteReviewPart, isActive: Bool) -> AttributedString {
    var text = AttributedString(part.text)
    if let quote = part.quote, let range = text.range(of: quote) {
      text[range].swiftUI.underlineStyle = .single
      if !part.isResolved { text[range].backgroundColor = isActive ? LiteTokens.Color.warningSubtle : LiteTokens.Color.muted }
    }
    return text
  }

  private var side: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        Picker(content.side, selection: $showsVersions) {
          Text(content.comments).tag(false)
          Text(content.versions).tag(true)
        }
        .labelsHidden()
        .litePicker(.segmented)
        if showsVersions {
          LiteVersionHistory(content.history, selection: $version) { onRestore($0.id) }
        } else {
          Text(content.open(parts.filter { $0.quote != nil && !$0.isResolved }.count))
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .accessibilityAddTraits(.updatesFrequently)
          ForEach($parts) { $part in
            if part.quote != nil { thread($part) }
          }
        }
      }
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.surface)
  }

  private func thread(_ part: Binding<LiteReviewPart>) -> some View {
    let one = part.wrappedValue
    return LiteCommentThread(
      one.comments,
      me: me,
      quote: one.quote,
      isResolved: one.isResolved,
      actions: LiteCommentActions(
        onReply: { text in
          let reply = LiteComment(id: UUID().uuidString, author: me, text: text, time: content.now, isMine: true)
          part.wrappedValue.comments.append(reply)
        },
        onDelete: { comment in part.wrappedValue.comments.removeAll { $0.id == comment.id } },
        onResolve: { part.wrappedValue.isResolved = $0 }
      )
    )
    .background(LiteTokens.Color.bg, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .outlined(active == one.id ? LiteTokens.Color.lineStrong : LiteTokens.Color.line)
    .simultaneousGesture(TapGesture().onEnded { active = one.id })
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

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
#endif
