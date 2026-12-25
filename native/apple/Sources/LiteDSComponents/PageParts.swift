import LiteDS
import SwiftUI

// MARK: - Tree view

/// Folders and files, or pages in sections. A tap on a branch opens it, a tap on an item at the end chooses it.
public struct LiteTreeView: View {
  let items: [LiteTreeItem]
  @Binding var selection: String?
  let systemImage: (LiteTreeItem, Bool) -> String?
  @State private var open: Set<String>

  /// - Parameters:
  ///   - selection: the id of the chosen item.
  ///   - initiallyOpen: the ids of the branches that start open.
  ///   - systemImage: the icon of an item, and whether it is an open branch. Return nil for no icon.
  public init(
    _ items: [LiteTreeItem], selection: Binding<String?>, initiallyOpen: Set<String> = [],
    systemImage: @escaping (LiteTreeItem, Bool) -> String? = { $0.children.isEmpty ? "doc.text" : $1 ? "folder.fill" : "folder" }
  ) {
    self.items = items
    _selection = selection
    _open = State(initialValue: initiallyOpen)
    self.systemImage = systemImage
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(items) { TreeRow(item: $0, level: 0, selection: $selection, open: $open, systemImage: systemImage) }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

private struct TreeRow: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var words
  let item: LiteTreeItem
  let level: Int
  @Binding var selection: String?
  @Binding var open: Set<String>
  let systemImage: (LiteTreeItem, Bool) -> String?

  private var isBranch: Bool { !item.children.isEmpty }
  private var isOpen: Bool { isBranch && open.contains(item.id) }
  private var isChosen: Bool { selection == item.id }

  var body: some View {
    let color = !item.isEnabled ? LiteTokens.Color.fgSubtle : isChosen ? LiteTokens.Color.link : LiteTokens.Color.fg
    VStack(alignment: .leading, spacing: 0) {
      Button {
        if isBranch {
          withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { open.flip(item.id) }
        } else {
          selection = item.id
        }
      } label: {
        HStack(spacing: LiteTokens.Space.s2) {
          Image(systemName: "chevron.right")
            .font(.system(size: LiteTokens.Platform.typeCaption, weight: .medium))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .rotationEffect(.degrees(isOpen ? 90 : 0))
            .opacity(isBranch ? 1 : 0)
            .frame(width: LiteTokens.Space.s4)
          if let image = systemImage(item, isOpen) {
            Image(systemName: image).foregroundStyle(item.isEnabled && !isChosen ? LiteTokens.Color.fgMuted : color).frame(width: LiteTokens.Space.s6)
          }
          Text(item.label).fontWeight(isChosen ? .medium : .regular).foregroundStyle(color).lineLimit(1)
          Spacer(minLength: 0)
          if let details = item.details { Text(details).small(item.isEnabled ? LiteTokens.Color.fgMuted : LiteTokens.Color.fgSubtle) }
        }
        .padding(.leading, LiteTokens.Space.s2 + LiteTokens.Space.s5 * CGFloat(level))
        .padding(.trailing, LiteTokens.Space.s3)
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .background(isChosen ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md))
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .disabled(!item.isEnabled)
      .accessibilityValue(isBranch ? (isOpen ? words.expanded : words.collapsed) : "")
      .accessibilityAddTraits(isChosen ? .isSelected : [])
      if isOpen {
        ForEach(item.children) { TreeRow(item: $0, level: level + 1, selection: $selection, open: $open, systemImage: systemImage) }
      }
    }
  }
}

// MARK: - Dock

/// An app or page in ``LiteDock``.
public struct LiteDockItem {
  public var name: String
  public var systemImage: String
  public var isActive: Bool
  /// New things in it; 0 shows no badge.
  public var badge: Int
  /// Puts a line before this item.
  public var isSeparated: Bool
  public var action: () -> Void

  public init(
    _ name: String, systemImage: String, isActive: Bool = false, badge: Int = 0, isSeparated: Bool = false, action: @escaping () -> Void
  ) {
    self.name = name
    self.systemImage = systemImage
    self.isActive = isActive
    self.badge = badge
    self.isSeparated = isSeparated
    self.action = action
  }
}

/// A floating bar of icons for a Mac or an iPad. A dot marks the open one. Icons grow under a pointer, and stay still for touch
/// and with Reduce Motion. On an iPhone, use a tab bar.
public struct LiteDock: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let items: [LiteDockItem]
  let magnifies: Bool
  @State private var pointer: CGFloat?

  private static let cell: CGFloat = 48
  private static let gap: CGFloat = 17

  public init(_ items: [LiteDockItem], magnifies: Bool = true) {
    self.items = items
    self.magnifies = magnifies
  }

  public var body: some View {
    HStack(spacing: 0) {
      ForEach(items.indices, id: \.self) { index in
        let item = items[index]
        if item.isSeparated {
          Rectangle().fill(LiteTokens.Color.lineStrong).frame(width: 1, height: LiteTokens.Space.s8).padding(.horizontal, LiteTokens.Space.s2)
        }
        Button(action: item.action) {
          VStack(spacing: LiteTokens.Space.s1) {
            Image(systemName: item.systemImage)
              .font(.system(size: 22))
              .foregroundStyle(item.isActive ? LiteTokens.Color.link : LiteTokens.Color.fg)
              .frame(width: 32, height: 28)
              .overlay(alignment: .topTrailing) { if item.badge > 0 { LiteBadge(item.badge).offset(x: 8, y: -6) } }
              .scaleEffect(Self.scale(at: middle(of: index), pointer: pointer), anchor: .bottom)
            Dot(color: item.isActive ? LiteTokens.Color.link : .clear, size: LiteTokens.Space.s1)
          }
          .frame(width: Self.cell, height: 52)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(item.name)
        .accessibilityLabel(item.name)
        .accessibilityValue(item.badge > 0 ? LiteBadge.text(for: item.badge, max: 99) : "")
        .accessibilityAddTraits(item.isActive ? .isSelected : [])
      }
    }
    .onContinuousHover { phase in
      guard magnifies, !reduceMotion else { return }
      withAnimation(LiteTokens.Spring.snappy) {
        if case .active(let place) = phase { pointer = place.x } else { pointer = nil }
      }
    }
    .padding(LiteTokens.Space.s2)
    .floating(LiteTokens.Radius.xl)
  }

  private func middle(of index: Int) -> CGFloat {
    let lines = items.prefix(index + 1).filter(\.isSeparated).count
    return Self.cell * (CGFloat(index) + 0.5) + Self.gap * CGFloat(lines)
  }

  /// 1.4 right under the pointer, and 1 from two icons away.
  static func scale(at middle: CGFloat, pointer: CGFloat?) -> CGFloat {
    guard let pointer else { return 1 }
    return 1 + 0.4 * max(0, 1 - abs(pointer - middle) / 96)
  }
}

// MARK: - Page header

/// The top of a page: its title, a line about it, its state and its actions. The actions stand beside the title where there is
/// room and under it on an iPhone.
public struct LitePageHeader<Media: View, Status: View, Actions: View, Tabs: View>: View {
  #if os(iOS)
  @Environment(\.horizontalSizeClass) private var sizeClass
  #endif
  @Environment(\.liteNavigationLabels) private var labels
  let title: String
  let description: String?
  let meta: [(systemImage: String, text: String)]
  let onBack: (() -> Void)?
  let media: Media
  let status: Status
  let actions: Actions
  let tabs: Tabs

  /// - Parameters:
  ///   - meta: short facts under the description, such as a date, each with an icon.
  ///   - onBack: shows a back button. Leave it out inside a `NavigationStack`, which has its own.
  ///   - media: a picture, an icon or initials before the title.
  ///   - status: a ``LiteStatusIndicator`` after the title.
  ///   - tabs: the tabs of the page, at its bottom.
  public init(
    _ title: String, description: String? = nil, meta: [(systemImage: String, text: String)] = [], onBack: (() -> Void)? = nil,
    @ViewBuilder media: () -> Media = { EmptyView() }, @ViewBuilder status: () -> Status = { EmptyView() },
    @ViewBuilder actions: () -> Actions = { EmptyView() }, @ViewBuilder tabs: () -> Tabs = { EmptyView() }
  ) {
    self.title = title
    self.description = description
    self.meta = meta
    self.onBack = onBack
    self.media = media()
    self.status = status()
    self.actions = actions()
    self.tabs = tabs()
  }

  private var isWide: Bool {
    #if os(iOS)
    sizeClass == .regular
    #else
    true
    #endif
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        if let onBack { ChatIconButton(labels.back, systemImage: "chevron.backward", action: onBack) }
        media
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
          FlowLayout(spacing: LiteTokens.Space.s3) {
            Text(title).font(.title2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
            status.padding(.top, 5)
          }
          if let description { Text(description).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize(horizontal: false, vertical: true) }
          if !meta.isEmpty {
            FlowLayout(spacing: LiteTokens.Space.s3) {
              ForEach(meta.indices, id: \.self) { Label(meta[$0].text, systemImage: meta[$0].systemImage).small() }
            }
          }
          if !isWide { HStack(spacing: LiteTokens.Space.s2) { actions } }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        if isWide { HStack(spacing: LiteTokens.Space.s2) { actions } }
      }
      VStack(alignment: .leading, spacing: 0) {
        tabs
        Line()
      }
    }
  }
}

// MARK: - Status indicator

/// A dot with a word that says how something is doing. The word always says the state, so nobody has to know the color.
public struct LiteStatusIndicator: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let label: String
  let tone: LiteDataTone
  let pulses: Bool
  let hidesLabel: Bool
  let isSmall: Bool

  /// - Parameters:
  ///   - tone: green for fine, amber for a warning, red for trouble, blue for news. Neutral is an open ring, for off or away.
  ///   - pulses: for something live. It stays still with Reduce Motion.
  ///   - hidesLabel: shows only the dot; VoiceOver still reads the label.
  public init(_ label: String, tone: LiteDataTone = .neutral, pulses: Bool = false, hidesLabel: Bool = false, isSmall: Bool = false) {
    self.label = label
    self.tone = tone
    self.pulses = pulses
    self.hidesLabel = hidesLabel
    self.isSmall = isSmall
  }

  public var body: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      dot
      if !hidesLabel {
        Text(label).font(isSmall ? ChatMetrics.caption : .body).foregroundStyle(isSmall ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
      }
    }
    .reads(label)
  }

  private var dot: some View {
    let size: CGFloat = isSmall ? 6 : 8
    return ZStack {
      if pulses && !reduceMotion {
        Moving { seconds in
          let at = LiteStatusIndicator.pulse(seconds)
          Circle().fill(tone.solid).scaleEffect(1 + 1.4 * at).opacity(0.5 * (1 - at))
        }
      }
      if tone == .neutral { Circle().strokeBorder(tone.solid, lineWidth: 2) } else { Circle().fill(tone.solid) }
    }
    .frame(width: size, height: size)
  }

  private static func pulse(_ seconds: Double) -> Double { share(seconds / LiteTokens.Platform.motionLoop) }
}

// MARK: - Usage meter

/// A part of what is used, in ``LiteUsageMeter``.
public struct LiteUsagePart: Sendable {
  public var label: String
  public var value: Double

  public init(_ label: String, _ value: Double) {
    self.label = label
    self.value = value
  }
}

/// How much of a limit is used, such as storage or seats. It turns amber near the limit and red at it, and the words under the
/// bar say the same.
public struct LiteUsageMeter<Action: View>: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.locale) private var locale
  private let style = ChartStyle()
  let label: String
  let used: Double
  let limit: Double
  let parts: [LiteUsagePart]
  let warnsAt: Double
  let note: String?
  let format: ((Double) -> String)?
  let action: Action

  /// - Parameters:
  ///   - parts: up to five parts of `used`, each with its own color and a legend.
  ///   - warnsAt: the share of the limit from which the bar turns amber.
  ///   - format: writes an amount, such as "48 GB".
  ///   - action: something to do about it, such as an Upgrade button.
  public init(
    _ label: String, used: Double, limit: Double, parts: [LiteUsagePart] = [], warnsAt: Double = 0.8, note: String? = nil,
    format: ((Double) -> String)? = nil, @ViewBuilder action: () -> Action = { EmptyView() }
  ) {
    self.label = label
    self.used = used
    self.limit = limit
    self.parts = Array(parts.prefix(5))
    self.warnsAt = warnsAt
    self.note = note
    self.format = format
    self.action = action()
  }

  private var part: Double { limit > 0 ? used / limit : 1 }
  private var tone: LiteDataTone { part >= 1 ? .red : part >= warnsAt ? .amber : .blue }

  private func write(_ value: Double) -> String { format?(value) ?? value.formatted(.number.locale(locale)) }

  private var state: String {
    if used > limit { return labels.over(write(used - limit)) }
    return part >= 1 ? labels.limitReached : labels.left(write(limit - used))
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        HStack {
          Text(label).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
          Spacer()
          Text(labels.usedOf(write(used), write(limit))).small()
        }
        bar.frame(height: LiteTokens.Space.s2).background(LiteTokens.Color.muted).clipShape(Capsule())
        HStack(spacing: LiteTokens.Space.s1) {
          if tone != .blue { Image(systemName: "exclamationmark.circle").small(tone.solid) }
          Text(state).small(tone == .blue ? LiteTokens.Color.fgMuted : tone.solid)
          Spacer()
          if let note { Text(note).small() }
        }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(label)
      .accessibilityValue(([labels.usedOf(write(used), write(limit)), state] + parts.map { "\($0.label) \(write($0.value))" } + [note].compactMap { $0 }).joined(separator: ", "))
      if !parts.isEmpty {
        ChartLegend(items: parts.indices.map { LegendItem(label: parts[$0].label, color: style.color($0), value: write(parts[$0].value)) })
      }
      action
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  private var bar: some View {
    GeometryReader { room in
      if parts.isEmpty || part >= 1 {
        Capsule().fill(tone.solid).frame(width: room.size.width * min(1, max(0, part)))
      } else {
        HStack(spacing: 2) {
          ForEach(parts.indices, id: \.self) { index in
            Rectangle().fill(style.color(index)).frame(width: max(0, room.size.width * parts[index].value / limit - 2))
          }
        }
      }
    }
  }
}

// MARK: - Countdown

/// The parts of the time that ``LiteCountdown`` shows.
public enum LiteCountdownUnit: Int, CaseIterable, Sendable {
  case days = 86_400
  case hours = 3600
  case minutes = 60
  case seconds = 1
}

/// The time that is left until a moment. VoiceOver reads it when people ask, and hears the end by itself.
public struct LiteCountdown: View {
  @Environment(\.liteNavigationLabels) private var labels
  let end: Date
  let units: [LiteCountdownUnit]
  let isInline: Bool
  let endedText: String?
  let onEnd: () -> Void

  /// - Parameters:
  ///   - end: the moment.
  ///   - units: what to show. The largest one takes the rest, so without days the hours go past 24.
  ///   - isInline: shows "02:14:09" in the font around it, in place of boxes.
  ///   - onEnd: is called once, when the time is up.
  public init(
    to end: Date, units: [LiteCountdownUnit] = LiteCountdownUnit.allCases, isInline: Bool = false, endedText: String? = nil,
    onEnd: @escaping () -> Void = {}
  ) {
    self.end = end
    self.units = LiteCountdownUnit.allCases.filter(units.contains)
    self.isInline = isInline
    self.endedText = endedText
    self.onEnd = onEnd
  }

  public var body: some View {
    // Starts on a whole second before now, so the numbers change together with the clock of the end.
    TimelineView(.periodic(from: end.addingTimeInterval(-Double(Self.left(until: end, at: Date()) + 1)), by: 1)) { time in
      let left = Self.left(until: end, at: time.date)
      let values = Self.values(left, units)
      if left == 0 {
        Text(endedText ?? labels.timeIsUp).font(isInline ? nil : .headline).foregroundStyle(LiteTokens.Color.fg)
      } else if isInline {
        Text(Self.clock(values)).monospacedDigit().foregroundStyle(LiteTokens.Color.fg).accessibilityLabel(spoken(values))
      } else {
        HStack(spacing: LiteTokens.Space.s2) {
          ForEach(units.indices, id: \.self) { index in
            VStack(spacing: 2) {
              Text(Self.padded(values[index])).font(.title.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
              Text(name(units[index], values[index])).small()
            }
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .padding(LiteTokens.Space.s3)
            .frame(maxWidth: 88)
            .overlay { RoundedRectangle(cornerRadius: LiteTokens.Radius.md).strokeBorder(LiteTokens.Color.line) }
          }
        }
        .reads(spoken(values))
      }
    }
    .task(id: end) {
      let left = max(0, end.timeIntervalSinceNow)
      do { try await Task.sleep(nanoseconds: UInt64(left * 1_000_000_000)) } catch { return }
      announce(endedText ?? labels.timeIsUp)
      onEnd()
    }
  }

  private func name(_ unit: LiteCountdownUnit, _ count: Int) -> String {
    switch unit {
    case .days: return labels.days(count)
    case .hours: return labels.hours(count)
    case .minutes: return labels.minutes(count)
    case .seconds: return labels.seconds(count)
    }
  }

  private func spoken(_ values: [Int]) -> String {
    zip(units, values).map { "\($1) \(name($0, $1))" }.joined(separator: " ")
  }

  static func left(until end: Date, at now: Date) -> Int { max(0, Int(end.timeIntervalSince(now).rounded(.up))) }

  static func values(_ left: Int, _ units: [LiteCountdownUnit]) -> [Int] {
    units.indices.map { (index: Int) -> Int in (index == 0 ? left : left % units[index - 1].rawValue) / units[index].rawValue }
  }

  static func clock(_ values: [Int]) -> String {
    values.indices.map { $0 == 0 && values.count > 2 ? "\(values[$0])" : padded(values[$0]) }.joined(separator: ":")
  }

  private static func padded(_ value: Int) -> String { value < 10 ? "0\(value)" : "\(value)" }
}

// MARK: - Scroll progress

/// A thin line that shows how far people are in a long text, from 0 to 1. ``LiteReadingView`` has one built in.
public struct LiteScrollProgress: View {
  @Environment(\.liteNavigationLabels) private var labels
  let progress: Double

  public init(_ progress: Double) {
    self.progress = min(1, max(0, progress))
  }

  public var body: some View {
    GeometryReader { room in
      ZStack(alignment: .leading) {
        LiteTokens.Color.muted
        LiteTokens.Color.primary.frame(width: room.size.width * progress)
      }
    }
    .frame(height: 3)
    .accessibilityElement()
    .accessibilityLabel(labels.readingProgress)
    .accessibilityValue(progress.formatted(.percent.precision(.fractionLength(0))))
  }
}

/// A round button that goes back to the top. It shows up after a part of the page, and the ring around it shows how far people
/// are.
public struct LiteScrollToTop: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let progress: Double
  let showsAfter: Double
  let action: () -> Void

  public init(_ progress: Double, showsAfter: Double = 0.1, action: @escaping () -> Void) {
    self.progress = min(1, max(0, progress))
    self.showsAfter = showsAfter
    self.action = action
  }

  public var body: some View {
    ZStack {
      if progress > showsAfter {
        Button(action: action) {
          Image(systemName: "arrow.up")
            .font(.system(size: LiteTokens.Platform.iconInline, weight: .medium))
            .foregroundStyle(LiteTokens.Color.fg)
            .frame(width: 44, height: 44)
            .background(LiteTokens.Color.bg, in: Circle())
            .overlay { Circle().strokeBorder(LiteTokens.Color.line, lineWidth: 2) }
            .overlay {
              Circle().inset(by: 1).trim(from: 0, to: progress).stroke(LiteTokens.Color.primary, lineWidth: 2).rotationEffect(.degrees(-90))
            }
            .shadow(color: .black.opacity(0.12), radius: 8, y: 2)
            .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .help(labels.backToTop)
        .accessibilityLabel(labels.backToTop)
        .transition(reduceMotion ? .opacity : .opacity.combined(with: .scale(scale: 0.8)))
      }
    }
    .frame(width: 44, height: 44)
    .animation(.easeOut(duration: LiteTokens.Platform.motionNormal), value: progress > showsAfter)
  }
}

/// A long text to scroll, with the line of ``LiteScrollProgress`` at its top and ``LiteScrollToTop`` in its corner.
public struct LiteReadingView<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let showsLine: Bool
  let showsButton: Bool
  let content: Content
  @State private var progress: Double = 0

  public init(showsLine: Bool = true, showsButton: Bool = true, @ViewBuilder content: () -> Content) {
    self.showsLine = showsLine
    self.showsButton = showsButton
    self.content = content()
  }

  public var body: some View {
    GeometryReader { room in
      ScrollViewReader { reader in
        ScrollView {
          content
            .id("top")
            .background(
              GeometryReader { text in
                let frame = text.frame(in: .named("reading"))
                Color.clear.preference(key: ReadShare.self, value: Self.share(scrolled: -frame.minY, height: frame.height, room: room.size.height))
              }
            )
        }
        .coordinateSpace(name: "reading")
        .onPreferenceChange(ReadShare.self) { progress = $0 }
        .overlay(alignment: .top) { if showsLine { LiteScrollProgress(progress) } }
        .overlay(alignment: .bottomTrailing) {
          if showsButton {
            LiteScrollToTop(progress) { withAnimation(reduceMotion ? nil : LiteTokens.Spring.gentle) { reader.scrollTo("top", anchor: .top) } }
              .padding(LiteTokens.Space.s4)
          }
        }
      }
    }
  }

  static func share(scrolled: CGFloat, height: CGFloat, room: CGFloat) -> Double {
    height > room ? min(1, max(0, Double(scrolled / (height - room)))) : 0
  }
}

private struct ReadShare: PreferenceKey {
  static let defaultValue: Double = 0
  static func reduce(value: inout Double, nextValue: () -> Double) { value = max(value, nextValue()) }
}

// MARK: - Theme toggle

/// What people chose in ``LiteThemeToggle``. Save it with `@AppStorage` and give ``colorScheme`` to `.preferredColorScheme(_:)`.
public enum LiteThemeChoice: String, CaseIterable, Sendable {
  case light, dark, system

  /// Nil follows the device.
  public var colorScheme: ColorScheme? {
    switch self {
    case .light: return .light
    case .dark: return .dark
    case .system: return nil
    }
  }
}

/// A button that switches between Light and Dark.
public struct LiteThemeToggle: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.colorScheme) private var scheme
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Binding var choice: LiteThemeChoice

  public init(_ choice: Binding<LiteThemeChoice>) {
    _choice = choice
  }

  public var body: some View {
    let isDark = (choice.colorScheme ?? scheme) == .dark
    Button {
      withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { choice = isDark ? .light : .dark }
    } label: {
      Label(isDark ? labels.toLight : labels.toDark, systemImage: isDark ? "moon" : "sun.max")
        .foregroundStyle(LiteTokens.Color.fg)
        .rotationEffect(.degrees(isDark ? 0 : 90))
    }
    .buttonStyle(.liteIcon)
    .help(isDark ? labels.toLight : labels.toDark)
  }
}

/// Light, Dark and System side by side, for a settings page.
public struct LiteThemePicker: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Binding var choice: LiteThemeChoice
  let showsLabels: Bool

  /// - Parameter showsLabels: words in place of icons.
  public init(_ choice: Binding<LiteThemeChoice>, showsLabels: Bool = false) {
    _choice = choice
    self.showsLabels = showsLabels
  }

  public var body: some View {
    Picker(labels.theme, selection: $choice) {
      item(.light, labels.light, "sun.max")
      item(.dark, labels.dark, "moon")
      item(.system, labels.system, "circle.lefthalf.filled")
    }
    .litePicker(.segmented)
    .labelsHidden()
  }

  @ViewBuilder
  private func item(_ choice: LiteThemeChoice, _ name: String, _ image: String) -> some View {
    if showsLabels { Text(name).tag(choice) } else { Image(systemName: image).accessibilityLabel(name).tag(choice) }
  }
}
