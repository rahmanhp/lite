import LiteDS
import SwiftUI

/// Where people write to the assistant. Put it at the bottom with `.safeAreaInset(edge: .bottom)`. On iOS the return key
/// starts a new line and Command-Return sends; on macOS Return sends and Option-Return starts a new line. Clear `text`
/// yourself once the message is really sent, so nothing gets lost.
public struct LitePromptInput<Files: View, Tools: View>: View {
  @Environment(\.liteChatLabels) private var labels
  @FocusState private var isFocused: Bool
  @Binding var text: String
  let placeholder: String?
  let canSend: Bool
  let isWriting: Bool
  let message: String?
  let onSend: () -> Void
  let onStop: () -> Void
  let onAdd: (() -> Void)?
  let files: Files
  let tools: Tools

  /// - Parameters:
  ///   - canSend: by default, when there is text. Pass false while a file is uploading.
  ///   - isWriting: the assistant is writing: Send turns into Stop. People can already type the next message.
  ///   - message: says under the field why a message can't be sent.
  ///   - onAdd: shows the plus button. Open the photo or file picker there.
  ///   - files: `LiteAttachment`s, above the text.
  ///   - tools: more controls after the plus button, such as `LiteModelPicker` or `LiteContextMeter`.
  public init(
    text: Binding<String>,
    placeholder: String? = nil,
    canSend: Bool? = nil,
    isWriting: Bool = false,
    message: String? = nil,
    onSend: @escaping () -> Void,
    onStop: @escaping () -> Void = {},
    onAdd: (() -> Void)? = nil,
    @ViewBuilder files: () -> Files = { EmptyView() },
    @ViewBuilder tools: () -> Tools = { EmptyView() }
  ) {
    _text = text
    self.placeholder = placeholder
    self.canSend = canSend ?? !text.wrappedValue.allSatisfy(\.isWhitespace)
    self.isWriting = isWriting
    self.message = message
    self.onSend = onSend
    self.onStop = onStop
    self.onAdd = onAdd
    self.files = files()
    self.tools = tools()
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: ChatMetrics.field, style: .continuous)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        if Files.self != EmptyView.self {
          ScrollView(.horizontal, showsIndicators: false) { HStack(spacing: LiteTokens.Space.s2) { files } }
        }
        field
        HStack(spacing: LiteTokens.Space.s1) {
          if let onAdd { ChatIconButton(labels.addFiles, systemImage: "plus", action: onAdd) }
          tools
          Spacer(minLength: 0)
          sendButton
        }
      }
      .padding(LiteTokens.Space.s2)
      .background(LiteTokens.Color.bg, in: shape)
      .overlay(
        shape.strokeBorder(
          isFocused ? LiteTokens.Color.ring : LiteTokens.Color.lineStrong,
          lineWidth: isFocused ? LiteTokens.Border.strong : LiteTokens.Border.default
        )
      )
      if let message {
        Text(message)
          .font(ChatMetrics.caption)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .padding(.horizontal, LiteTokens.Space.s2)
          .onAppear { announce(message) }
      }
    }
  }

  private var field: some View {
    TextField(labels.message, text: $text, prompt: Text(placeholder ?? labels.placeholder).foregroundColor(LiteTokens.Color.fgSubtle), axis: .vertical)
      .textFieldStyle(.plain)
      .font(.body)
      .lineLimit(1...8)
      .foregroundStyle(LiteTokens.Color.fg)
      .focused($isFocused)
      .padding(.horizontal, LiteTokens.Space.s1)
      .padding(.top, LiteTokens.Space.s1)
      .accessibilityLabel(labels.message)
      #if os(macOS)
      .onSubmit {
        if canSend && !isWriting { onSend() }
        isFocused = true
      }
      #endif
  }

  private var sendButton: some View {
    let title = isWriting ? labels.stop : labels.send
    return Button(action: isWriting ? onStop : onSend) {
      Label(title, systemImage: isWriting ? "stop.fill" : "arrow.up")
        .labelStyle(.iconOnly)
        .font(.system(size: ChatMetrics.round * 0.45, weight: .semibold))
    }
    .buttonStyle(RoundButtonStyle(isStop: isWriting))
    .disabled(!isWriting && !canSend)
    .keyboardShortcut(isWriting ? KeyboardShortcut(".", modifiers: .command) : KeyboardShortcut(.return, modifiers: .command))
    .help(title)
  }
}

private struct RoundButtonStyle: ButtonStyle {
  @Environment(\.isEnabled) private var isEnabled
  let isStop: Bool

  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .foregroundStyle(isEnabled ? (isStop ? LiteTokens.Color.bg : LiteTokens.Color.primaryFg) : LiteTokens.Color.fgSubtle)
      .frame(width: ChatMetrics.round, height: ChatMetrics.round)
      .background(isEnabled ? (isStop ? LiteTokens.Color.inverse : LiteTokens.Color.primary) : LiteTokens.Color.muted, in: Circle())
      .opacity(configuration.isPressed ? 0.7 : 1)
      .frame(minWidth: LiteTokens.Platform.sizeTarget, minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
  }
}

public enum LiteAttachmentStatus: Sendable, Equatable {
  case ready
  /// Going up, with how far it is from 0 to 1 when you know it.
  case uploading(Double? = nil)
  /// What went wrong, in a few words.
  case error(String? = nil)
}

/// A file or image that goes with a message.
public struct LiteAttachment<Thumbnail: View>: View {
  @Environment(\.liteChatLabels) private var labels
  let name: String
  let type: String?
  let size: Int64?
  let status: LiteAttachmentStatus
  let onOpen: (() -> Void)?
  let onRetry: (() -> Void)?
  let onRemove: (() -> Void)?
  let thumbnail: Thumbnail

  /// - Parameters:
  ///   - type: what it is, such as "PDF"; the end of the name when left out.
  ///   - size: in bytes.
  ///   - onRetry: shows Try again after an error.
  ///   - onRemove: shows Remove. Leave it out once the message is sent.
  ///   - thumbnail: a small picture of an image or page; an icon of a file when left out.
  public init(
    _ name: String,
    type: String? = nil,
    size: Int64? = nil,
    status: LiteAttachmentStatus = .ready,
    onOpen: (() -> Void)? = nil,
    onRetry: (() -> Void)? = nil,
    onRemove: (() -> Void)? = nil,
    @ViewBuilder thumbnail: () -> Thumbnail = { EmptyView() }
  ) {
    self.name = name
    self.type = type
    self.size = size
    self.status = status
    self.onOpen = onOpen
    self.onRetry = onRetry
    self.onRemove = onRemove
    self.thumbnail = thumbnail()
  }

  private var hasFailed: Bool {
    if case .error = status { return true }
    return false
  }

  private var details: String? {
    switch status {
    case .uploading(let progress):
      return [labels.uploading, progress.map(percent)].compactMap { $0 }.joined(separator: " ")
    case .error(let error):
      return error ?? labels.uploadFailed
    case .ready:
      let ending = name.contains(".") ? name.split(separator: ".").last?.uppercased() : nil
      let parts = [type ?? ending, size?.formatted(.byteCount(style: .file))].compactMap { $0 }
      return parts.isEmpty ? nil : parts.joined(separator: " · ")
    }
  }

  public var body: some View {
    HStack(spacing: 0) {
      if let onOpen {
        Button(action: onOpen) { summary.contentShape(Rectangle()) }.buttonStyle(.plain)
      } else {
        summary.accessibilityElement(children: .combine)
      }
      if hasFailed, let onRetry { ChatIconButton(labels.retry, systemImage: "arrow.clockwise", action: onRetry) }
      if let onRemove { ChatIconButton(labels.remove(name), systemImage: "xmark", action: onRemove) }
    }
    .frame(width: 260)
    .chatCard(border: hasFailed ? LiteTokens.Color.danger : LiteTokens.Color.line)
    // Every percent would be too much; an error is enough.
    .onChange(of: hasFailed) { if $0, let details { announce("\(name), \(details)") } }
  }

  private var summary: some View {
    HStack(spacing: 10) {
      switch status {
      case .uploading: IconTile(systemImage: nil)
      case .error:
        IconTile(systemImage: "exclamationmark.circle", background: LiteTokens.Color.dangerSubtle, color: LiteTokens.Color.danger)
      case .ready:
        if Thumbnail.self == EmptyView.self {
          IconTile(systemImage: "doc.text")
        } else {
          thumbnail
            .frame(width: ChatMetrics.tile, height: ChatMetrics.tile)
            .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        }
      }
      // The end of the name, such as .pdf, stays in view.
      NameAndDetails(name: name, details: details, detailsColor: hasFailed ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        .lineLimit(1)
        .truncationMode(.middle)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(LiteTokens.Space.s2)
  }
}

func percent(_ fraction: Double) -> String {
  min(max(fraction, 0), 1).formatted(.percent.precision(.fractionLength(0)))
}

public enum LiteSuggestionsLayout: Sendable {
  /// Chips that wrap, above the text field.
  case row
  /// Rows with a line between them, for an empty conversation.
  case list
}

/// Short prompts to start with or to go on. Each starts with a verb and can be sent as it is.
public struct LiteSuggestions: View {
  let suggestions: [String]
  let layout: LiteSuggestionsLayout
  let onSelect: (String) -> Void

  public init(_ suggestions: [String], layout: LiteSuggestionsLayout = .row, onSelect: @escaping (String) -> Void) {
    self.suggestions = suggestions
    self.layout = layout
    self.onSelect = onSelect
  }

  public var body: some View {
    switch layout {
    case .row:
      FlowLayout {
        ForEach(suggestions, id: \.self) { text in
          Button {
            onSelect(text)
          } label: {
            Text(text)
              .font(ChatMetrics.reasoning)
              .foregroundStyle(LiteTokens.Color.fg)
              .padding(.horizontal, LiteTokens.Space.s3)
              .frame(minHeight: ChatMetrics.round)
              .overlay(Capsule().strokeBorder(LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default))
              .contentShape(Capsule())
          }
          .buttonStyle(.plain)
        }
      }
    case .list:
      VStack(spacing: 0) {
        ForEach(suggestions, id: \.self) { text in
          if text != suggestions.first { Divider().overlay(LiteTokens.Color.line) }
          Button {
            onSelect(text)
          } label: {
            HStack(spacing: LiteTokens.Space.s3) {
              Image(systemName: "arrow.forward").foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
              Text(text).foregroundStyle(LiteTokens.Color.fg).multilineTextAlignment(.leading)
              Spacer(minLength: 0)
            }
            .font(.body)
            .padding(.horizontal, LiteTokens.Space.s1)
            .frame(minHeight: LiteTokens.Platform.sizeTarget + LiteTokens.Space.s2)
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
        }
      }
    }
  }
}

/// A model people can choose: say in `details` what it is good at.
public struct LiteModel: Identifiable, Hashable, Sendable {
  public let id: String
  public let name: String
  public let details: String?

  public init(id: String, name: String, details: String? = nil) {
    self.id = id
    self.name = name
    self.details = details
  }
}

/// The model that answers: a system menu with all models.
public struct LiteModelPicker: View {
  @Environment(\.liteChatLabels) private var labels
  @Binding var selection: LiteModel.ID
  let models: [LiteModel]

  public init(_ models: [LiteModel], selection: Binding<LiteModel.ID>) {
    self.models = models
    _selection = selection
  }

  public var body: some View {
    let current = models.first { $0.id == selection }?.name ?? ""
    Menu {
      ForEach(models) { model in
        Toggle(isOn: Binding(get: { model.id == selection }, set: { _ in selection = model.id })) {
          Text(model.name)
          if let details = model.details { Text(details) }
        }
      }
    } label: {
      HStack(spacing: LiteTokens.Space.s1) {
        Text(current).font(ChatMetrics.reasoning.weight(.medium)).lineLimit(1)
        #if os(iOS)
        Image(systemName: "chevron.down").font(.caption2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fgMuted)
        #endif
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .menuStyle(.button)
    .buttonStyle(.borderless)
    .tint(LiteTokens.Color.fg)
    .fixedSize(horizontal: false, vertical: true)
    .accessibilityLabel(labels.model)
    .accessibilityValue(current)
  }
}

public enum LiteContextMeterVariant: Sendable {
  /// A small ring with the percentage, for the tools of `LitePromptInput`.
  case ring
  /// A bar with the amounts, for a sheet or a settings screen.
  case bar
}

/// How much of the memory of a conversation is used, in tokens. Turns to a warning at 80% and to danger when it is full.
public struct LiteContextMeter: View {
  enum Level: Equatable {
    case normal, high, full
  }

  @Environment(\.liteChatLabels) private var labels
  let used: Int
  let total: Int
  let variant: LiteContextMeterVariant

  public init(used: Int, total: Int, variant: LiteContextMeterVariant = .ring) {
    self.used = used
    self.total = total
    self.variant = variant
  }

  var fraction: Double { total <= 0 ? 0 : min(max(Double(used) / Double(total), 0), 1) }

  var level: Level { fraction >= 1 ? .full : fraction >= 0.8 ? .high : .normal }

  private var color: Color {
    switch level {
    case .normal: return LiteTokens.Color.primary
    case .high: return LiteTokens.Color.warning
    case .full: return LiteTokens.Color.danger
    }
  }

  public var body: some View {
    Group {
      switch variant {
      case .ring:
        HStack(spacing: 6) {
          ZStack {
            Circle().stroke(LiteTokens.Color.lineStrong, lineWidth: 3)
            Circle().trim(from: 0, to: fraction).stroke(color, lineWidth: 3).rotationEffect(.degrees(-90))
          }
          .padding(1.5)
          .frame(width: LiteTokens.Space.s4 + 2, height: LiteTokens.Space.s4 + 2)
          Text(percent(fraction)).monospacedDigit().foregroundStyle(LiteTokens.Color.fgMuted)
        }
      case .bar:
        VStack(spacing: 6) {
          HStack {
            Text(labels.context).foregroundStyle(LiteTokens.Color.fg)
            Spacer()
            Text(labels.contextAmount(shortCount(used), shortCount(total))).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          ProgressView(value: fraction).progressViewStyle(.linear).tint(color)
        }
        .frame(maxWidth: 320)
      }
    }
    .font(ChatMetrics.caption)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.context)
    .accessibilityValue(percent(fraction))
    // Read once when it gets high and once when it is full, not on every message.
    .onChange(of: level) { level in
      if level != .normal { announce(level == .full ? labels.contextFull : labels.contextHigh) }
    }
  }
}

/// 64000 as "64K" and 1200000 as "1.2M", the way the language of the device writes it.
func shortCount(_ count: Int) -> String {
  count.formatted(.number.notation(.compactName))
}
