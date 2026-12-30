import LiteDS
import SwiftUI

// MARK: - Speed dial

/// Where the actions of ``LiteSpeedDial`` open.
public enum LiteSpeedDialSide: Sendable {
  case up, down, leading, trailing
}

/// One round button that opens two to five actions. The plus turns into a cross while it is open. Names stand beside the icons
/// when it opens up or down; to the sides only the icons fit, and VoiceOver reads the names.
public struct LiteSpeedDial: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var words
  let actions: [LiteAction]
  let label: String
  let systemImage: String
  let side: LiteSpeedDialSide
  let isSmall: Bool
  @State private var isOpen: Bool

  /// - Parameter label: what the button is for, such as Create.
  public init(
    _ label: String, systemImage: String = "plus", side: LiteSpeedDialSide = .up, isSmall: Bool = false, initiallyOpen: Bool = false,
    actions: [LiteAction]
  ) {
    self.label = label
    self.systemImage = systemImage
    self.side = side
    self.isSmall = isSmall
    self.actions = actions
    _isOpen = State(initialValue: initiallyOpen)
  }

  private var isUpright: Bool { side == .up || side == .down }

  public var body: some View {
    let layout =
      isUpright
      ? AnyLayout(VStackLayout(alignment: .trailing, spacing: LiteTokens.Space.s3)) : AnyLayout(HStackLayout(spacing: LiteTokens.Space.s3))
    layout {
      if side == .down || side == .trailing { button }
      if isOpen {
        ForEach(actions.indices, id: \.self) { index in
          let order = side == .up || side == .leading ? actions.count - 1 - index : index
          item(actions[index])
            .transition(reduceMotion ? .opacity : .opacity.combined(with: .scale(scale: 0.8)))
            .animation(.easeOut(duration: LiteTokens.Platform.motionNormal).delay(reduceMotion ? 0 : Double(order) * 0.03), value: isOpen)
        }
      }
      if side == .up || side == .leading { button }
    }
  }

  private var button: some View {
    let size: CGFloat = isSmall ? 44 : 56
    return Button {
      withAnimation(reduceMotion ? .easeOut(duration: LiteTokens.Platform.motionNormal) : LiteTokens.Spring.snappy) { isOpen.toggle() }
    } label: {
      Image(systemName: systemImage)
        .font(.system(size: isSmall ? 18 : 22, weight: .medium))
        .rotationEffect(.degrees(isOpen ? 45 : 0))
        .foregroundStyle(LiteTokens.Color.primaryFg)
        .frame(width: size, height: size)
        .background { Circle().fill(LiteTokens.Color.primary).shadow(color: .black.opacity(0.16), radius: 8, y: 3) }
        .contentShape(Circle())
    }
    .buttonStyle(.plain)
    .help(label)
    .accessibilityLabel(label)
    .accessibilityValue(isOpen ? words.expanded : words.collapsed)
  }

  private func item(_ action: LiteAction) -> some View {
    Button {
      withAnimation(.easeOut(duration: LiteTokens.Platform.motionFast)) { isOpen = false }
      action.action()
    } label: {
      HStack(spacing: LiteTokens.Space.s2) {
        Image(systemName: action.systemImage).font(.system(size: LiteTokens.Platform.iconInline)).frame(width: LiteTokens.Space.s6)
        if isUpright { Text(action.name).fontWeight(.medium).lineLimit(1) }
      }
      .foregroundStyle(action.color)
      .padding(.horizontal, isUpright ? LiteTokens.Space.s4 : 10)
      .frame(minHeight: 44)
      .floating(22)
      .contentShape(Capsule())
    }
    .buttonStyle(.plain)
    .disabled(!action.isEnabled)
    .help(action.name)
    .accessibilityLabel(action.name)
  }
}

// MARK: - Action bar

/// Comes up from the bottom when people pick things in a list: how many, what to do with them, and a way to clear the choice.
/// Put it over the bottom of the list with `.overlay(alignment: .bottom)`. Actions that don't fit go into a menu.
public struct LiteActionBar: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let count: Int
  let actions: [LiteAction]
  let onClear: () -> Void
  /// Keeps the last number while the bar goes away.
  @State private var last = 0

  /// - Parameter count: how many things are picked. At 0 the bar goes away.
  public init(count: Int, actions: [LiteAction], onClear: @escaping () -> Void) {
    self.count = count
    self.actions = actions
    self.onClear = onClear
  }

  public var body: some View {
    ZStack {
      if count > 0 {
        ViewThatFits(in: .horizontal) {
          bar(named: true)
          bar(named: false)
        }
        .padding(LiteTokens.Space.s1)
        .frame(maxWidth: 560)
        .floating(LiteTokens.Radius.xl)
        .transition(reduceMotion ? .opacity : .opacity.combined(with: .move(edge: .bottom)))
      }
    }
    .animation(reduceMotion ? .easeOut(duration: LiteTokens.Platform.motionNormal) : LiteTokens.Spring.gentle, value: count > 0)
    .onAppear { last = count }
    .onChange(of: count) { now in
      guard now > 0 else { return }
      last = now
      announce(labels.selected(now))
    }
  }

  private func bar(named: Bool) -> some View {
    let shown = Self.shown(actions.count, room: named ? 3 : 4)
    return HStack(spacing: named ? LiteTokens.Space.s1 : 0) {
      ChatIconButton(labels.clear, systemImage: "xmark", action: onClear)
      Text(labels.selected(count > 0 ? count : last)).fontWeight(.medium).foregroundStyle(LiteTokens.Color.fg).lineLimit(1).monospacedDigit()
      Spacer(minLength: LiteTokens.Space.s4)
      ForEach(0..<shown, id: \.self) { index in
        let action = actions[index]
        if named {
          Button(action: action.action) {
            Label(action.name, systemImage: action.systemImage)
              .lineLimit(1)
              .fixedSize()
              .foregroundStyle(action.color)
              .padding(.horizontal, LiteTokens.Space.s2)
              .frame(minHeight: LiteTokens.Platform.sizeTarget)
              .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
          .disabled(!action.isEnabled)
        } else {
          ChatIconButton(action.name, systemImage: action.systemImage, color: action.color, action: action.action).disabled(!action.isEnabled)
        }
      }
      if shown < actions.count {
        MoreMenu(label: labels.moreActions) {
          ForEach(shown..<actions.count, id: \.self) { index in
            let action = actions[index]
            Button(role: action.tone == .red ? .destructive : nil, action: action.action) { Label(action.name, systemImage: action.systemImage) }
              .disabled(!action.isEnabled)
          }
        }
      }
    }
  }

  /// How many actions stand in the bar: all of them, or one less than the room to leave a place for the menu.
  static func shown(_ count: Int, room: Int) -> Int { count <= room ? count : room - 1 }
}

// MARK: - Floating toolbar

/// A tool in ``LiteFloatingToolbar``.
public struct LiteTool {
  public var name: String
  public var systemImage: String
  /// For tools that are on or off, such as Bold. Nil for tools that do something once.
  public var isOn: Bool?
  /// Puts a line before this tool.
  public var isSeparated: Bool
  public var action: () -> Void

  public init(_ name: String, systemImage: String, isOn: Bool? = nil, isSeparated: Bool = false, action: @escaping () -> Void) {
    self.name = name
    self.systemImage = systemImage
    self.isOn = isOn
    self.isSeparated = isSeparated
    self.action = action
  }
}

/// Tools that float above selected text, such as Bold and Comment. They are there while something is selected in the content,
/// stay inside its width, and go under the selection when there is no room above it.
public struct LiteFloatingToolbar<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let selection: CGRect?
  let tools: [LiteTool]
  let content: Content

  /// - Parameter selection: where the selection is inside the content, and nil when nothing is selected. A `UITextView` or
  ///   `NSTextView` gives it with ``liteSelection``.
  public init(selection: CGRect?, tools: [LiteTool], @ViewBuilder content: () -> Content) {
    self.selection = selection
    self.tools = tools
    self.content = content()
  }

  public var body: some View {
    content.overlay {
      GeometryReader { room in
        ZStack {
          if let selection {
            AboveSelection(selection: selection, top: room.frame(in: .global).minY) {
              ViewThatFits(in: .horizontal) {
                bar
                ScrollView(.horizontal, showsIndicators: false) { bar }.frame(height: LiteTokens.Platform.sizeTarget + 4)
              }
              .floating(LiteTokens.Radius.md + 2)
            }
            .transition(reduceMotion ? .opacity : .opacity.combined(with: .scale(scale: 0.95)))
          }
        }
        .animation(.easeOut(duration: LiteTokens.Platform.motionFast), value: selection == nil)
      }
    }
  }

  private var bar: some View {
    HStack(spacing: 2) {
      ForEach(tools.indices, id: \.self) { index in
        let tool = tools[index]
        if tool.isSeparated {
          Rectangle().fill(LiteTokens.Color.line).frame(width: 1, height: LiteTokens.Space.s5).padding(.horizontal, LiteTokens.Space.s1)
        }
        Button(action: tool.action) {
          Image(systemName: tool.systemImage)
            .font(.system(size: LiteTokens.Platform.iconInline))
            .foregroundStyle(tool.isOn == true ? LiteTokens.Color.link : LiteTokens.Color.fg)
            .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
            .background(tool.isOn == true ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(tool.name)
        .accessibilityLabel(tool.name)
        .accessibilityAddTraits(tool.isOn == true ? .isSelected : [])
      }
    }
    .padding(2)
  }
}

/// Puts its one view over the middle of a selection, or under it when it would leave the screen.
private struct AboveSelection: Layout {
  let selection: CGRect
  /// How far the content is from the top of the screen.
  let top: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { proposal.replacingUnspecifiedDimensions() }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    for view in subviews {
      let size = view.sizeThatFits(ProposedViewSize(width: bounds.width, height: nil))
      let at = LiteToolbarPlace.origin(bar: size, selection: selection, width: bounds.width, top: top)
      view.place(at: CGPoint(x: bounds.minX + at.x, y: bounds.minY + at.y), proposal: ProposedViewSize(size))
    }
  }
}

enum LiteToolbarPlace {
  static func origin(bar: CGSize, selection: CGRect, width: CGFloat, top: CGFloat) -> CGPoint {
    let above = selection.minY - bar.height - LiteTokens.Space.s2
    return CGPoint(
      x: (selection.midX - bar.width / 2).between(0, width - bar.width),
      y: above + top >= 0 ? above : selection.maxY + LiteTokens.Space.s2
    )
  }
}

#if os(iOS)
extension UITextView {
  /// Where the selection is in this view, for ``LiteFloatingToolbar``. Nil when nothing is selected.
  public var liteSelection: CGRect? {
    guard let range = selectedTextRange, !range.isEmpty else { return nil }
    let lines = selectionRects(for: range).map(\.rect).filter { $0.width > 0 }
    guard let first = lines.first else { return nil }
    return lines.dropFirst().reduce(first) { $0.union($1) }.offsetBy(dx: -contentOffset.x, dy: -contentOffset.y)
  }
}
#else
extension NSTextView {
  /// Where the selection is in this view, for ``LiteFloatingToolbar``. Nil when nothing is selected.
  public var liteSelection: CGRect? {
    let range = selectedRange()
    guard range.length > 0, let window else { return nil }
    let onScreen = firstRect(forCharacterRange: range, actualRange: nil)
    return convert(window.convertFromScreen(onScreen), from: nil)
  }
}
#endif

// MARK: - Hold to confirm

/// A button for something that can't be undone: people keep it pressed until it is full. A short press says what to do. VoiceOver
/// can't hold, so there a second press confirms.
public struct LiteHoldToConfirm: View {
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.liteNavigationLabels) private var labels
  let label: String
  let systemImage: String?
  let isDangerous: Bool
  let seconds: Double
  let onConfirm: () -> Void
  @State private var fill: CGFloat = 0
  @State private var hint: String?
  @State private var isDone = false
  @State private var holding: Task<Void, Never>?

  /// - Parameters:
  ///   - isDangerous: red, for deleting. Turn it off for something big that isn't dangerous, such as publishing.
  ///   - seconds: how long to hold.
  public init(
    _ label: String, systemImage: String? = nil, isDangerous: Bool = true, seconds: Double = 1.2, onConfirm: @escaping () -> Void
  ) {
    self.label = label
    self.systemImage = systemImage
    self.isDangerous = isDangerous
    self.seconds = seconds
    self.onConfirm = onConfirm
  }

  public var body: some View {
    let text = isDangerous ? LiteTokens.Color.danger : LiteTokens.Color.link
    let soft = isDangerous ? LiteTokens.Color.dangerSubtle : LiteTokens.Color.primarySubtle
    let strong = isDangerous ? LiteTokens.Color.dangerSolid : LiteTokens.Color.primary
    ZStack {
      // The widest text decides the size, so the button does not jump.
      ForEach([label, labels.keepHolding, labels.pressAgain], id: \.self) { row($0, systemImage).hidden() }
      row(shown, isDone ? "checkmark" : systemImage).foregroundStyle(isEnabled ? text : LiteTokens.Color.fgSubtle)
    }
    .padding(.horizontal, LiteTokens.Space.s6)
    .frame(minHeight: max(44, LiteTokens.Platform.sizeTarget))
    .background(isEnabled ? soft : LiteTokens.Color.muted)
    // The same words in white, over the part that is full.
    .overlay {
      row(shown, isDone ? "checkmark" : systemImage)
        .foregroundStyle(LiteTokens.Color.primaryFg)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(strong)
        .mask(alignment: .leading) { Rectangle().scaleEffect(x: fill, anchor: .leading) }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous))
    .contentShape(Rectangle())
    .gesture(
      DragGesture(minimumDistance: 0)
        .onChanged { move in
          if holding == nil { start() }
          // Letting the finger slide away stops it, such as at the start of a scroll.
          if abs(move.translation.height) > 40 { stop() }
        }
        .onEnded { _ in
          stop()
          holding = nil
        },
      including: isEnabled ? .all : .none
    ) {
      stop()
      holding = nil
    }
    .confirmsWithKeys(isEnabled, shape: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous)) { press() }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(shown == label ? "" : shown)
    .accessibilityAddTraits(.isButton)
    .accessibilityAction { press() }
    .task(id: hint) {
      guard hint != nil, (try? await Task.sleep(nanoseconds: 2_500_000_000)) != nil else { return }
      hint = nil
    }
    .onDisappear { holding?.cancel() }
  }

  private var shown: String { isDone ? labels.done : hint ?? label }

  private func row(_ text: String, _ image: String?) -> some View {
    HStack(spacing: LiteTokens.Space.s2) {
      if let image { Image(systemName: image) }
      Text(text).lineLimit(1)
    }
    .font(.body.weight(.medium))
  }

  private func start() {
    guard !isDone else { return }
    withAnimation(.linear(duration: seconds)) { fill = 1 }
    holding = Task {
      guard (try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))) != nil else { return }
      finish()
    }
  }

  private func stop() {
    guard let holding, !holding.isCancelled else { return }
    holding.cancel()
    hint = labels.keepHolding
    withAnimation(.easeOut(duration: LiteTokens.Platform.motionSlow)) { fill = 0 }
  }

  private func press() {
    guard isEnabled, !isDone else { return }
    guard hint == labels.pressAgain else {
      hint = labels.pressAgain
      announce(labels.pressAgain)
      return
    }
    fill = 1
    finish()
  }

  private func finish() {
    // So letting go afterwards changes nothing.
    holding?.cancel()
    hint = nil
    isDone = true
    tapHand()
    announce(labels.done)
    onConfirm()
    Task {
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      withAnimation(.easeOut(duration: LiteTokens.Platform.motionSlow)) {
        isDone = false
        fill = 0
      }
    }
  }
}

// MARK: - Swipe to confirm

/// People drag the handle to the end to confirm, so nothing happens by accident. For paying or sending. A tap only shakes the
/// handle. VoiceOver confirms with a normal press.
public struct LiteSwipeToConfirm: View {
  private enum Phase { case ready, working, done }

  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.layoutDirection) private var direction
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteNavigationLabels) private var labels
  let label: String
  let systemImage: String
  let onConfirm: @MainActor () async -> Bool
  @State private var place: CGFloat = 0
  @State private var phase = Phase.ready

  private static let handle: CGFloat = 48
  private static let edge = LiteTokens.Space.s1

  /// - Parameter onConfirm: may take its time: a ring turns until it returns. Return false when it failed, and the handle goes
  ///   back.
  public init(_ label: String, systemImage: String = "arrow.forward", onConfirm: @escaping @MainActor () async -> Bool) {
    self.label = label
    self.systemImage = systemImage
    self.onConfirm = onConfirm
  }

  public var body: some View {
    GeometryReader { size in
      let room = max(1, size.size.width - Self.handle - Self.edge * 2)
      Stepwise(share: place) { track(room, $0) }
      .frame(maxHeight: .infinity)
    }
    .frame(height: 56)
    .background(LiteTokens.Color.muted)
    .clipShape(Capsule())
    .frame(maxWidth: 360)
    .confirmsWithKeys(isEnabled && phase == .ready, shape: Capsule()) { go() }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(shown)
    .accessibilityAddTraits(.isButton)
    .accessibilityAction { go() }
  }

  private func track(_ room: CGFloat, _ place: CGFloat) -> some View {
    let fill = phase == .done ? LiteTokens.Color.success : LiteTokens.Color.primary
    // The handle turns light right at the start, and only gets its color back when it is home again.
    let left = Double((place / 0.05).between(0, 1))
    return ZStack(alignment: .leading) {
      Capsule().fill(fill).frame(width: max(0, Self.handle + Self.edge * 2 + room * place)).opacity(left)
      Text(shown)
        .font(.body.weight(.medium))
        .lineLimit(1)
        .minimumScaleFactor(0.8)
        .foregroundStyle(!isEnabled ? LiteTokens.Color.fgSubtle : place > 0.5 ? onFill : LiteTokens.Color.fg)
        .opacity(phase == .ready ? Double(max(0, 1 - place * 2)) : 1)
        .padding(.horizontal, Self.handle + LiteTokens.Space.s3)
        .frame(maxWidth: .infinity)
      ZStack {
        Circle().fill(isEnabled ? LiteTokens.Color.primary : LiteTokens.Color.lineStrong)
        if isEnabled { Circle().fill(LiteTokens.Color.bg).opacity(left) }
        if phase == .working {
          Working()
        } else {
          Image(systemName: phase == .done ? "checkmark" : systemImage)
            .font(.system(size: 18, weight: .medium))
            .foregroundStyle(!isEnabled ? LiteTokens.Color.fgMuted : left < 0.5 ? LiteTokens.Color.primaryFg : fill)
        }
      }
      .frame(width: Self.handle, height: Self.handle)
      .contentShape(Circle())
      .offset(x: Self.edge + room * place)
      .gesture(drag(room), including: isEnabled && phase == .ready ? .all : .none) {
        if phase == .ready, self.place > 0 { withAnimation(LiteTokens.Spring.snappy) { self.place = 0 } }
      }
      .simultaneousGesture(TapGesture().onEnded(shake), including: isEnabled && phase == .ready ? .all : .none)
    }
  }

  private var shown: String {
    switch phase {
    case .ready: return label
    case .working: return labels.working
    case .done: return labels.done
    }
  }

  /// The green turns light in Dark, so the text on it takes the color of the page.
  private var onFill: Color { phase == .done ? LiteTokens.Color.bg : LiteTokens.Color.primaryFg }

  private func drag(_ room: CGFloat) -> some Gesture {
    DragGesture(minimumDistance: 4)
      .onChanged { place = (($0.translation.width * (direction == .rightToLeft ? -1 : 1)) / room).between(0, 1) }
      .onEnded { _ in if place >= 0.9 { go() } else { withAnimation(LiteTokens.Spring.snappy) { place = 0 } } }
  }

  private func shake() {
    guard !reduceMotion else { return }
    withAnimation(.easeOut(duration: LiteTokens.Platform.motionFast)) { place = 0.06 }
    withAnimation(.spring(response: 0.3, dampingFraction: 0.4).delay(LiteTokens.Platform.motionFast)) { place = 0 }
  }

  private func go() {
    guard isEnabled, phase == .ready else { return }
    phase = .working
    tapHand()
    withAnimation(LiteTokens.Spring.snappy) { place = 1 }
    announce(labels.working)
    Task {
      let worked = await onConfirm()
      withAnimation(LiteTokens.Spring.snappy) {
        phase = worked ? .done : .ready
        if !worked { place = 0 }
      }
      if worked { announce(labels.done) }
    }
  }
}

// MARK: - Swipe row

/// A row with actions behind it, for a `LazyVStack` or a card: drag it aside and they show up. VoiceOver offers the same actions
/// in its menu. Inside a `List`, use the system's `.swipeActions`.
public struct LiteSwipeRow<Content: View>: View {
  @Environment(\.layoutDirection) private var direction
  let leading: [LiteAction]
  let trailing: [LiteAction]
  let allowsFullSwipe: Bool
  let content: Content
  @State private var place: CGFloat
  @State private var start: CGFloat?
  @State private var width: CGFloat = 0

  /// - Parameters:
  ///   - leading: up to two actions at the start of the row, `trailing` at its end.
  ///   - allowsFullSwipe: dragging the row all the way runs the outer action at once. Offer Undo when it does something big.
  ///   - initiallyOpen: shows the actions of this edge at once.
  public init(
    leading: [LiteAction] = [], trailing: [LiteAction] = [], allowsFullSwipe: Bool = true, initiallyOpen: HorizontalEdge? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.leading = Array(leading.prefix(2))
    self.trailing = Array(trailing.prefix(2))
    self.allowsFullSwipe = allowsFullSwipe
    self.content = content()
    let open = initiallyOpen.map { $0 == .leading ? CGFloat(min(2, leading.count)) : -CGFloat(min(2, trailing.count)) } ?? 0
    _place = State(initialValue: open * SwipeMath.slot)
  }

  private var isFull: Bool { allowsFullSwipe && SwipeMath.isFull(place, width) }

  public var body: some View {
    content
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(LiteTokens.Color.bg)
      .contentShape(Rectangle())
      .offset(x: place)
      .background(alignment: place > 0 ? .leading : .trailing) { if place != 0 { actions } }
      .background(GeometryReader { room in Color.clear.onAppear { width = room.size.width }.onChange(of: room.size.width) { width = $0 } })
      .clipped()
      .gesture(drag, isSimultaneous: true) {
        guard start != nil else { return }
        start = nil
        withAnimation(LiteTokens.Spring.snappy) { place = SwipeMath.rest(place, (place > 0 ? leading : trailing).count) }
      }
      .onChange(of: isFull) { if $0 { tapHand() } }
      .accessibilityElement(children: .combine)
      .accessibilityActions {
        ForEach((leading + trailing).indices, id: \.self) { index in
          let action = (leading + trailing)[index]
          if action.isEnabled { Button(action.name) { run(action) } }
        }
      }
  }

  private var actions: some View {
    let side = place > 0 ? leading : trailing
    return HStack(spacing: 0) {
      ForEach(side.indices, id: \.self) { index in
        if !isFull || index == (place > 0 ? 0 : side.count - 1) { button(side[index]) }
      }
    }
    .frame(width: abs(place))
    .animation(LiteTokens.Spring.snappy, value: isFull)
    .accessibilityHidden(true)
  }

  private func button(_ action: LiteAction) -> some View {
    Button { run(action) } label: {
      VStack(spacing: 2) {
        Image(systemName: action.systemImage).font(.system(size: LiteTokens.Platform.iconInline))
        Text(action.name).font(ChatMetrics.caption.weight(.medium)).lineLimit(1).fixedSize()
      }
      // The solid red is dark in both themes; the other tones turn light in Dark.
      .foregroundStyle(action.tone == .red ? LiteTokens.Color.primaryFg : LiteTokens.Color.bg)
      .frame(minWidth: 0, maxWidth: .infinity, maxHeight: .infinity)
      .background(action.tone == .red ? LiteTokens.Color.dangerSolid : action.tone.solid)
      .clipped()
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .disabled(!action.isEnabled)
  }

  private var drag: some Gesture {
    DragGesture(minimumDistance: 16)
      .onChanged { move in
        // Up and down belongs to the list around it.
        if start == nil {
          guard abs(move.translation.width) > abs(move.translation.height) else { return }
          start = place
        }
        let by = move.translation.width * (direction == .rightToLeft ? -1 : 1)
        place = ((start ?? 0) + by).between(-limit(trailing), limit(leading))
      }
      .onEnded { _ in
        guard start != nil else { return }
        start = nil
        let side = place > 0 ? leading : trailing
        if isFull, let outer = place > 0 ? side.first : side.last, outer.isEnabled {
          run(outer)
        } else {
          withAnimation(LiteTokens.Spring.snappy) { place = SwipeMath.rest(place, side.count) }
        }
      }
  }

  private func limit(_ side: [LiteAction]) -> CGFloat {
    side.isEmpty ? 0 : allowsFullSwipe ? width : SwipeMath.slot * CGFloat(side.count)
  }

  private func run(_ action: LiteAction) {
    withAnimation(LiteTokens.Spring.snappy) { place = 0 }
    action.action()
  }
}

enum SwipeMath {
  static let slot: CGFloat = 80

  static func isFull(_ place: CGFloat, _ width: CGFloat) -> Bool { width > 0 && abs(place) > width * 0.6 }

  /// Where the row stays after people let go: open when it is more than half way, or closed.
  static func rest(_ place: CGFloat, _ count: Int) -> CGFloat {
    let open = slot * CGFloat(count)
    return abs(place) > open / 2 ? (place > 0 ? open : -open) : 0
  }
}
