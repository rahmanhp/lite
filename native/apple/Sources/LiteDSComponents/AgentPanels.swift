import LiteDS
import SwiftUI
import WebKit

/// The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version and
/// what you can do with it, then the work itself, as a preview or as code. Give it a height.
public struct LiteArtifactPanel<Preview: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var showsCode = false
  @Binding var version: Int
  let title: String
  let details: String?
  let systemImage: String
  let code: String?
  let isWriting: Bool
  let versions: Int
  let isFullScreen: Binding<Bool>?
  let onDownload: (() -> Void)?
  let onClose: (() -> Void)?
  let preview: Preview

  /// - Parameters:
  ///   - details: the kind of work, such as "Document" or "Web page".
  ///   - systemImage: an SF Symbol.
  ///   - code: its source, for Copy. With both a preview and code, there is a switch between them.
  ///   - isWriting: shows that the work is still coming in.
  ///   - version: the version on screen, from 0, out of `versions`.
  ///   - isFullScreen: shows Full screen.
  ///   - preview: the finished work, as people will see it.
  public init(
    _ title: String,
    details: String? = nil,
    systemImage: String = "doc.text",
    code: String? = nil,
    isWriting: Bool = false,
    version: Binding<Int> = .constant(0),
    versions: Int = 1,
    isFullScreen: Binding<Bool>? = nil,
    onDownload: (() -> Void)? = nil,
    onClose: (() -> Void)? = nil,
    @ViewBuilder preview: () -> Preview
  ) {
    self.title = title
    self.details = details
    self.systemImage = systemImage
    self.code = code
    self.isWriting = isWriting
    _version = version
    self.versions = versions
    self.isFullScreen = isFullScreen
    self.onDownload = onDownload
    self.onClose = onClose
    self.preview = preview()
  }

  private var hasPreview: Bool { Preview.self != EmptyView.self }

  public var body: some View {
    VStack(spacing: 0) {
      header
      if versions > 1 || code != nil || onDownload != nil { tools }
      Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
      ZStack(alignment: .topLeading) {
        if let code, showsCode || !hasPreview {
          GeometryReader { room in
            ScrollView([.vertical, .horizontal]) {
              Text(code)
                .font(ChatMetrics.code)
                .foregroundStyle(LiteTokens.Color.fg)
                .textSelection(.enabled)
                .fixedSize()
                .padding(LiteTokens.Space.s4)
                // Short code starts at the top too, instead of in the middle.
                .frame(minWidth: room.size.width, minHeight: room.size.height, alignment: .topLeading)
            }
          }
          .background(LiteTokens.Color.surface)
          .transition(.opacity)
        } else {
          preview.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).transition(.opacity)
        }
      }
      .animation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionNormal), value: showsCode)
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: isWriting) { if $0 { announce(labels.writing) } }
  }

  private var header: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      if isWriting {
        IconTile(systemImage: nil, background: .clear)
      } else {
        IconTile(systemImage: systemImage, background: LiteTokens.Color.primarySubtle, color: LiteTokens.Color.link)
      }
      NameAndDetails(name: title, details: isWriting ? labels.writing : details)
        .lineLimit(1)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
      HStack(spacing: 0) {
        if let isFullScreen {
          let isOn = isFullScreen.wrappedValue
          ChatIconButton(
            isOn ? labels.exitFullScreen : labels.fullScreen,
            systemImage: isOn ? "arrow.down.right.and.arrow.up.left" : "arrow.up.left.and.arrow.down.right"
          ) { isFullScreen.wrappedValue.toggle() }
        }
        if let onClose { ChatIconButton(labels.close, systemImage: "xmark", action: onClose) }
      }
    }
    .padding(.leading, LiteTokens.Space.s3)
    .padding(.trailing, LiteTokens.Space.s1)
    .padding(.vertical, LiteTokens.Space.s2)
  }

  private var tools: some View {
    HStack(spacing: 0) {
      if code != nil, hasPreview {
        Picker(labels.preview, selection: $showsCode) {
          Text(labels.preview).tag(false)
          Text(labels.code).tag(true)
        }
        .litePicker(.segmented)
        .labelsHidden()
        .fixedSize()
      }
      Spacer(minLength: LiteTokens.Space.s2)
      LiteBranchSwitcher(index: $version, count: versions)
      if let code { CopyButton(text: code) }
      if let onDownload { ChatIconButton(labels.download, systemImage: "arrow.down.to.line", action: onDownload) }
    }
    .padding(.leading, LiteTokens.Space.s3)
    .padding(.trailing, LiteTokens.Space.s1)
    .padding(.bottom, LiteTokens.Space.s1)
  }
}

extension LiteArtifactPanel where Preview == EmptyView {
  /// Only the source, without a preview.
  public init(
    _ title: String,
    details: String? = nil,
    systemImage: String = "doc.text",
    code: String,
    isWriting: Bool = false,
    version: Binding<Int> = .constant(0),
    versions: Int = 1,
    isFullScreen: Binding<Bool>? = nil,
    onDownload: (() -> Void)? = nil,
    onClose: (() -> Void)? = nil
  ) {
    self.init(
      title, details: details, systemImage: systemImage, code: code, isWriting: isWriting, version: version, versions: versions,
      isFullScreen: isFullScreen, onDownload: onDownload, onClose: onClose
    ) { EmptyView() }
  }
}

public enum LiteWebDevice: CaseIterable, Sendable {
  case desktop
  case tablet
  case phone

  var width: CGFloat? {
    switch self {
    case .desktop: return nil
    case .tablet: return 768
    case .phone: return 375
    }
  }

  var systemImage: String {
    switch self {
    case .desktop: return "desktopcomputer"
    case .tablet: return "ipad"
    case .phone: return "iphone"
    }
  }

  func title(_ labels: LiteAgentLabels) -> String {
    switch self {
    case .desktop: return labels.desktop
    case .tablet: return labels.tablet
    case .phone: return labels.phone
    }
  }
}

public enum LiteWebPreviewStatus: Sendable {
  case ready
  /// The page is still being built.
  case loading
  case error
}

/// What a ``LiteWebPreview`` shows.
public enum LiteWebPage: Sendable, Hashable {
  case url(URL)
  /// The page itself. Without an address of its own, it gets no cookies or storage.
  case html(String)
}

/// A page the assistant built, running in a small browser: an address, back, forward, reload, and a switch between the widths
/// of a desktop, a tablet and a phone. Nothing it stores is kept. Give it a height.
///
/// A Mac app with the App Sandbox needs the capability Outgoing Connections (Client), also for a page from `.html`.
public struct LiteWebPreview: View {
  @Environment(\.liteAgentLabels) private var labels
  @StateObject private var browser = Browser()
  @State private var width: CGFloat = 0
  let title: String
  let page: LiteWebPage
  let address: String?
  let status: LiteWebPreviewStatus
  let device: Binding<LiteWebDevice>?
  let onAddressChange: ((String) -> Void)?
  let onOpen: (() -> Void)?

  /// - Parameters:
  ///   - title: says what the page is, for VoiceOver.
  ///   - address: the text of the address bar. The URL when left out.
  ///   - device: shows the switch between the widths, where there is room.
  ///   - onAddressChange: lets people type another address. Called with Go on the keyboard.
  ///   - onOpen: shows Open in the browser.
  public init(
    _ title: String,
    page: LiteWebPage,
    address: String? = nil,
    status: LiteWebPreviewStatus = .ready,
    device: Binding<LiteWebDevice>? = nil,
    onAddressChange: ((String) -> Void)? = nil,
    onOpen: (() -> Void)? = nil
  ) {
    self.title = title
    self.page = page
    self.address = address
    self.status = status
    self.device = device
    self.onAddressChange = onAddressChange
    self.onOpen = onOpen
  }

  private var isLoading: Bool { status == .loading || (status == .ready && browser.isLoading) }
  private var hasFailed: Bool { status == .error || (status == .ready && browser.hasFailed) }
  private var isWide: Bool { width >= 560 }

  private var shownAddress: String {
    if let address { return address }
    if case .url(let url) = page { return url.absoluteString }
    return ""
  }

  public var body: some View {
    VStack(spacing: 0) {
      bar
      Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
      ZStack(alignment: .top) {
        LiteTokens.Color.surface
        if status == .ready {
          WebPageView(browser: browser, page: page)
            .frame(maxWidth: device?.wrappedValue.width ?? .infinity)
            .overlay(
              Rectangle()
                .strokeBorder(LiteTokens.Color.line, lineWidth: device?.wrappedValue.width == nil ? 0 : LiteTokens.Border.default)
                .allowsHitTesting(false)
            )
            .opacity(hasFailed ? 0 : 1)
            .accessibilityLabel(title)
        }
        if hasFailed { failure } else if isLoading { LoadingBar() }
      }
      .frame(minHeight: 160)
    }
    .background(GeometryReader { room in
      Color.clear.onAppear { width = room.size.width }.onChange(of: room.size.width) { width = $0 }
    })
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title)
    .onChange(of: isLoading) { if $0 { announce(labels.loading) } }
    .onChange(of: hasFailed) { if $0 { announce(labels.pageFailed) } }
  }

  private var bar: some View {
    HStack(spacing: 0) {
      if isWide || browser.canGoBack || browser.canGoForward {
        ChatIconButton(labels.back, systemImage: "chevron.backward") { browser.view.goBack() }.disabled(!browser.canGoBack)
        ChatIconButton(labels.forward, systemImage: "chevron.forward") { browser.view.goForward() }.disabled(!browser.canGoForward)
      }
      ChatIconButton(labels.reload, systemImage: "arrow.clockwise") { browser.reload() }.disabled(status != .ready)
      AddressBar(address: shownAddress, onChange: onAddressChange).padding(.horizontal, LiteTokens.Space.s1)
      if isWide, let device {
        ForEach(LiteWebDevice.allCases, id: \.self) { item in
          let isOn = device.wrappedValue == item
          ChatIconButton(
            item.title(labels), systemImage: item.systemImage, color: isOn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted
          ) { device.wrappedValue = item }
          .background(
            isOn ? LiteTokens.Color.primarySubtle : .clear,
            in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
          )
          .accessibilityAddTraits(isOn ? .isSelected : [])
        }
      }
      if let onOpen { ChatIconButton(labels.openInBrowser, systemImage: "safari", action: onOpen) }
    }
    .padding(.horizontal, LiteTokens.Space.s1)
    .padding(.vertical, LiteTokens.Space.s1)
  }

  private var failure: some View {
    VStack(spacing: LiteTokens.Space.s1) {
      StatusMark(status: .error, size: LiteTokens.Space.s8).padding(.bottom, LiteTokens.Space.s2)
      Text(labels.pageFailed).font(.headline).foregroundStyle(LiteTokens.Color.fg)
      Text(labels.pageFailedHint).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .multilineTextAlignment(.center)
    .frame(maxWidth: 280)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .accessibilityElement(children: .combine)
  }
}

private struct AddressBar: View {
  @Environment(\.liteAgentLabels) private var labels
  @State private var draft = ""
  let address: String
  let onChange: ((String) -> Void)?

  var body: some View {
    HStack(spacing: 6) {
      Image(systemName: "lock.fill")
        .font(.system(size: LiteTokens.Platform.iconInline * 0.75))
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .accessibilityHidden(true)
      if let onChange {
        TextField(labels.address, text: $draft)
          .textFieldStyle(.plain)
          .autocorrectionDisabled()
          #if os(iOS)
          .textInputAutocapitalization(.never)
          .keyboardType(.URL)
          #endif
          .submitLabel(.go)
          .onSubmit { onChange(draft.trimmingCharacters(in: .whitespaces)) }
      } else {
        Text(address)
          .textSelection(.enabled)
          .frame(maxWidth: .infinity, alignment: .leading)
          .accessibilityLabel(labels.address)
          .accessibilityValue(address)
      }
    }
    .font(ChatMetrics.caption)
    .foregroundStyle(LiteTokens.Color.fg)
    .lineLimit(1)
    .padding(.horizontal, LiteTokens.Space.s3)
    .frame(minHeight: ChatMetrics.round)
    .background(LiteTokens.Color.muted, in: Capsule())
    .onAppear { draft = address }
    .onChange(of: address) { draft = $0 }
  }
}

/// A thin line that runs along the top while a page loads.
private struct LoadingBar: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    TimelineView(.animation(paused: reduceMotion)) { time in
      GeometryReader { room in
        let loop = LiteTokens.Platform.motionLoop
        let place = reduceMotion ? 0.5 : time.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: loop) / loop
        Rectangle()
          .fill(LiteTokens.Color.primary)
          .frame(width: room.size.width * 0.4)
          .offset(x: room.size.width * (place * 1.4 - 0.4))
      }
    }
    .frame(height: 3)
    .background(LiteTokens.Color.line)
    .clipped()
    .accessibilityHidden(true)
  }
}

@MainActor
private final class Browser: NSObject, ObservableObject, WKNavigationDelegate {
  @Published var isLoading = false
  @Published var hasFailed = false
  @Published var canGoBack = false
  @Published var canGoForward = false
  private var page: LiteWebPage?

  lazy var view: WKWebView = {
    let configuration = WKWebViewConfiguration()
    configuration.websiteDataStore = .nonPersistent()
    let view = WKWebView(frame: .zero, configuration: configuration)
    view.navigationDelegate = self
    return view
  }()

  func show(_ page: LiteWebPage) {
    guard page != self.page else { return }
    self.page = page
    load()
  }

  func reload() {
    // A page from a string, or one that never came, has nothing to load again by itself.
    if case .url = page, !hasFailed { view.reload() } else { load() }
  }

  private func load() {
    switch page {
    case .url(let url): view.load(URLRequest(url: url))
    case .html(let html): view.loadHTMLString(html, baseURL: nil)
    case nil: break
    }
  }

  func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
    isLoading = true
    hasFailed = false
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    isLoading = false
    canGoBack = webView.canGoBack
    canGoForward = webView.canGoForward
  }

  func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed(error) }

  func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed(error) }

  private func failed(_ error: Error) {
    // A newer address took over: the page did not fail.
    if (error as NSError).code == NSURLErrorCancelled { return }
    isLoading = false
    hasFailed = true
  }
}

#if canImport(UIKit)
private struct WebPageView: UIViewRepresentable {
  let browser: Browser
  let page: LiteWebPage

  func makeUIView(context: Context) -> WKWebView { browser.view }
  func updateUIView(_ view: WKWebView, context: Context) { browser.show(page) }
}
#else
private struct WebPageView: NSViewRepresentable {
  let browser: Browser
  let page: LiteWebPage

  func makeNSView(context: Context) -> WKWebView { browser.view }
  func updateNSView(_ view: WKWebView, context: Context) { browser.show(page) }
}
#endif
