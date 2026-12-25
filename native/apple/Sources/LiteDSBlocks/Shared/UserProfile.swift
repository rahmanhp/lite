import LiteDS
import LiteDSComponents
import SwiftUI

/// A piece of work in ``LiteUserProfileBlock``.
public struct LiteWorkItem: Identifiable {
  public var id: String
  public var title: String
  public var details: String

  public init(id: String, title: String, details: String) {
    self.id = id
    self.title = title
    self.details = details
  }
}

/// A number about someone, in ``LiteUserProfileBlock``.
public struct LiteProfileNumber: Identifiable {
  public var name: String
  public var value: String
  public var id: String { name }

  public init(_ name: String, _ value: String) {
    self.name = name
    self.value = value
  }
}

/// The words of ``LiteUserProfileBlock``. The defaults are an example: replace them with your own.
public struct LiteUserProfileContent {
  public var title = "Profile"
  public var name = "Ana Putri"
  public var role = "Product designer at Lite Design"
  public var about = "I design the parts of an app you never notice, and write about how they came to be."
  public var place = "Jakarta"
  public var site = "ana.example.com"
  public var joined = "Joined March 2025"
  public var follow = "Follow"
  public var following = "Following"
  public var message = "Message"
  public var numbers = [
    LiteProfileNumber("Projects", "24"),
    LiteProfileNumber("Followers", "1,280"),
    LiteProfileNumber("Following", "96"),
  ]
  public var sections = "Show"
  public var work = "Work"
  public var more = "About"
  public var items = [
    LiteWorkItem(id: "website", title: "Website redesign", details: "A calmer home page with one clear action."),
    LiteWorkItem(id: "icons", title: "Icon set", details: "Forty icons drawn on one grid."),
  ]
  public var skillsTitle = "Good at"
  public var skills = ["Interface design", "Writing", "Accessibility", "Prototyping"]

  public init() {
    #if os(macOS)
    message = "Message…"
    #endif
  }
}

/// A public profile: who someone is, how to follow or reach them, and their work.
public struct LiteUserProfileBlock: View {
  @State private var showsAbout = false
  @Binding var isFollowing: Bool
  let content: LiteUserProfileContent
  let onMessage: () -> Void
  let onOpenSite: () -> Void
  let onOpenWork: (_ workID: String) -> Void

  public init(
    isFollowing: Binding<Bool>,
    content: LiteUserProfileContent = LiteUserProfileContent(),
    onMessage: @escaping () -> Void,
    onOpenSite: @escaping () -> Void,
    onOpenWork: @escaping (_ workID: String) -> Void
  ) {
    _isFollowing = isFollowing
    self.content = content
    self.onMessage = onMessage
    self.onOpenSite = onOpenSite
    self.onOpenWork = onOpenWork
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(spacing: LiteTokens.Space.s4) {
          Initials(name: content.name, size: LiteTokens.Space.s16)
          VStack(alignment: .leading, spacing: 2) {
            Text(content.name).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
            Text(content.role).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          }
        }
        Text(content.about)
        places
        HStack(spacing: LiteTokens.Space.s6) {
          ForEach(content.numbers) { number in
            VStack(alignment: .leading, spacing: 0) {
              Text(number.value).font(.headline).monospacedDigit()
              Text(number.name).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
            }
            .accessibilityElement(children: .combine)
          }
        }
        actions
        Picker(content.sections, selection: $showsAbout) {
          Text(content.work).tag(false)
          Text(content.more).tag(true)
        }
        .labelsHidden()
        .litePicker(.segmented)
        if showsAbout { skills } else { work }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 560)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var places: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Label(content.place, systemImage: "mappin.and.ellipse")
      Button(action: onOpenSite) {
        Label(content.site, systemImage: "link").foregroundStyle(LiteTokens.Color.link)
      }
      .buttonStyle(.plain)
      .accessibilityAddTraits(.isLink)
      Label(content.joined, systemImage: "calendar")
    }
    .font(.callout)
    .foregroundStyle(LiteTokens.Color.fgMuted)
  }

  private var actions: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      Button {
        isFollowing.toggle()
      } label: {
        HStack(spacing: LiteTokens.Space.s1) {
          if isFollowing { Image(systemName: "checkmark").accessibilityHidden(true) }
          Text(isFollowing ? content.following : content.follow)
        }
        .frame(maxWidth: fillsWidth ? .infinity : nil)
      }
      .buttonStyle(.lite(isFollowing ? .tinted : .filled))
      Button(action: onMessage) {
        Text(content.message).frame(maxWidth: fillsWidth ? .infinity : nil)
      }
      .buttonStyle(.lite(.bordered))
    }
  }

  private var work: some View {
    VStack(spacing: 0) {
      ForEach(content.items) { item in
        Button {
          onOpenWork(item.id)
        } label: {
          HStack(spacing: LiteTokens.Space.s3) {
            RowText(title: item.title, details: item.details)
            Image(systemName: "chevron.right").font(.footnote).foregroundStyle(LiteTokens.Color.fgSubtle).accessibilityHidden(true)
          }
          .padding(.vertical, LiteTokens.Space.s3)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        Divider().overlay(LiteTokens.Color.line)
      }
    }
  }

  private var skills: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.skillsTitle).font(.headline).accessibilityAddTraits(.isHeader)
      ForEach(content.skills, id: \.self) { skill in
        StatusPill(text: skill, color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
      }
    }
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
