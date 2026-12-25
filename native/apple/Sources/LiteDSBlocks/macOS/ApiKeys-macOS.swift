#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// What a key of ``LiteApiKeysBlock`` may do.
public enum LiteKeyAccess: CaseIterable, Sendable {
  case read
  case write
}

/// A key for other software, in ``LiteApiKeysBlock``.
public struct LiteApiKey: Identifiable {
  public var id: String
  public var name: String
  /// the last characters of the key; the rest is never shown again.
  public var end: String
  public var access: LiteKeyAccess
  public var used: String

  public init(id: String, name: String, end: String, access: LiteKeyAccess, used: String) {
    self.id = id
    self.name = name
    self.end = end
    self.access = access
    self.used = used
  }

  /// Keys to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteApiKey(id: "website", name: "Website", end: "4kQd", access: .read, used: "Used 5 minutes ago"),
    LiteApiKey(id: "backup", name: "Nightly backup", end: "p0Wz", access: .write, used: "Used last night"),
    LiteApiKey(id: "old", name: "Old mobile app", end: "9hTs", access: .write, used: "Last used 14 August"),
  ]
}

/// A key that was just made. Its secret is shown only once.
public struct LiteNewApiKey {
  public var name: String
  public var secret: String

  public init(name: String, secret: String) {
    self.name = name
    self.secret = secret
  }
}

/// The words of ``LiteApiKeysBlock``. The defaults are an example: replace them with your own.
public struct LiteApiKeysContent {
  public var title = "API Keys"
  public var lead = "A key lets other software work with your account. Use a separate one for each place."
  public var create = "Create Key"
  public var name = "Name"
  public var namePrompt = "Where you will use it, such as Website"
  public var access = "Access"
  public var read = "Read only"
  public var write = "Read and write"
  public var save = "Create"
  public var cancel = "Cancel"
  public var ready: (_ name: String) -> String = { "\($0) is ready" }
  public var once = "Copy the key now. For your safety it is shown only this time."
  public var key = "New key"
  public var done = "I Have Copied It"
  public var remove = "Remove"
  public var removeName: (_ name: String) -> String = { "Remove \($0)" }
  public var ask: (_ name: String) -> String = { "Remove \($0)?" }
  public var askText = "Software that uses this key stops working at once. This cannot be undone."
  public var keep = "Keep It"
  public var empty = "You have no keys yet."

  public init() {}
}

/// Keys for other software: create one, copy it the one time it is shown, and remove the ones nobody uses.
public struct LiteApiKeysBlock: View {
  @State private var isCreating = false
  @State private var name = ""
  @State private var access = LiteKeyAccess.read
  /// The key people want to remove, while they are asked.
  @State private var asked: LiteApiKey?
  @Binding var newKey: LiteNewApiKey?
  let keys: [LiteApiKey]
  let content: LiteApiKeysContent
  let onCreate: (_ name: String, _ access: LiteKeyAccess) -> Void
  let onRemove: (_ keyID: String) -> Void

  /// - Parameters:
  ///   - keys: the newest first; start with ``LiteApiKey/examples``.
  ///   - newKey: the key that was just made, or nil. The block sets it to nil when people have copied it.
  ///   - onCreate: make the key on your server, add it to `keys` and set `newKey`.
  public init(
    keys: [LiteApiKey],
    newKey: Binding<LiteNewApiKey?>,
    content: LiteApiKeysContent = LiteApiKeysContent(),
    onCreate: @escaping (_ name: String, _ access: LiteKeyAccess) -> Void,
    onRemove: @escaping (_ keyID: String) -> Void
  ) {
    self.keys = keys
    _newKey = newKey
    self.content = content
    self.onCreate = onCreate
    self.onRemove = onRemove
  }

  private func text(_ access: LiteKeyAccess) -> String { access == .read ? content.read : content.write }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        HStack(alignment: .top, spacing: LiteTokens.Space.s4) {
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          Spacer()
          Button {
            newKey = nil
            isCreating = true
          } label: {
            Label(content.create, systemImage: "plus")
          }
          .buttonStyle(.lite)
          .disabled(isCreating)
        }
        if isCreating { form }
        if let newKey { ready(newKey) }
        if keys.isEmpty {
          Text(content.empty)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .frame(maxWidth: .infinity)
            .padding(LiteTokens.Space.s8)
            .outlined()
        } else {
          list
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s5)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .liteAlert(
      content.ask(asked?.name ?? ""),
      isPresented: Binding(get: { asked != nil }, set: { if !$0 { asked = nil } }),
      message: content.askText,
      action: content.remove,
      role: .destructive,
      cancel: content.keep
    ) {
      if let asked { onRemove(asked.id) }
    }
  }

  private var form: some View {
    let words = name.trimmingCharacters(in: .whitespaces)
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Field(label: content.name, text: $name, prompt: content.namePrompt)
      Picker(content.access, selection: $access) {
        ForEach(LiteKeyAccess.allCases, id: \.self) { Text(text($0)).tag($0) }
      }
      .litePicker(.menu)
      .fixedSize()
      HStack(spacing: LiteTokens.Space.s2) {
        Spacer()
        Button(content.cancel, action: closeForm).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.save) {
          onCreate(words, access)
          closeForm()
        }
        .buttonStyle(.lite)
        .keyboardShortcut(.defaultAction)
        .disabled(words.isEmpty)
      }
    }
    .padding(LiteTokens.Space.s4)
    .outlined()
  }

  private func closeForm() {
    isCreating = false
    name = ""
    access = .read
  }

  private func ready(_ key: LiteNewApiKey) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        Image(systemName: "checkmark.circle").foregroundStyle(LiteTokens.Color.success).accessibilityHidden(true)
        RowText(title: content.ready(key.name), details: content.once)
      }
      LiteCopyField(content.key, value: key.secret)
      HStack {
        Spacer()
        Button(content.done) { newKey = nil }.buttonStyle(.lite(.bordered))
      }
    }
    .padding(LiteTokens.Space.s4)
    .outlined()
  }

  private var list: some View {
    VStack(spacing: 0) {
      ForEach(keys) { key in
        if key.id != keys.first?.id { Divider().overlay(LiteTokens.Color.line) }
        HStack(spacing: LiteTokens.Space.s3) {
          RowIcon(systemImage: "key")
          VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: LiteTokens.Space.s2) {
              Text(key.name).fontWeight(.medium)
              StatusPill(text: text(key.access), color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
            }
            HStack(spacing: LiteTokens.Space.s1) {
              Text("…\(key.end)").font(.callout.monospaced())
              Text("· \(key.used)")
            }
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .accessibilityElement(children: .combine)
          Spacer()
          Button(content.remove) { asked = key }
            .buttonStyle(.lite(.plain))
            .accessibilityLabel(content.removeName(key.name))
        }
        .padding(LiteTokens.Space.s4)
      }
    }
    .outlined()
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

private struct RowIcon: View {
  let systemImage: String

  var body: some View {
    Image(systemName: systemImage)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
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

/// A text field with its name above it.
private struct Field: View {
  let label: String
  @Binding var text: String
  var prompt = ""
  var lines = 1...1

  var body: some View {
    let isLong = lines.upperBound > 1
    VStack(alignment: .leading, spacing: 6) {
      Text(label).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      TextField(label, text: $text, prompt: Text(prompt), axis: isLong ? .vertical : .horizontal)
        .lineLimit(lines)
        .labelsHidden()
        .padding(.vertical, isLong ? LiteTokens.Space.s2 : 0)
        .liteTextField()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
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
