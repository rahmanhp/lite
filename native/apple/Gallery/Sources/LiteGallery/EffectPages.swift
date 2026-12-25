import LiteDS
import LiteDSComponents
import SwiftUI

struct EffectPage: View {
  static let names = ["effect-text", "effect-rows", "effect-beams", "effect-backgrounds", "effect-globe", "effect-landing", "effect-buttons"]
  let name: String
  @State private var party = 0

  private struct Note: Identifiable {
    let id: Int
    let title: String
    let text: String
  }

  private let notes = [
    Note(id: 1, title: "New order", text: "Oak shelf, 2 pieces"), Note(id: 2, title: "Payment received", text: "Order 10482"),
    Note(id: 3, title: "New review", text: "5 out of 5 stars"),
  ]
  private let jakarta = LiteGlobePlace(latitude: -6.2, longitude: 106.8)
  private let tokyo = LiteGlobePlace(latitude: 35.7, longitude: 139.7)
  private let sydney = LiteGlobePlace(latitude: -33.9, longitude: 151.2)

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
      switch name {
      case "effect-rows": rows
      case "effect-beams": beams
      case "effect-backgrounds": backgrounds
      case "effect-globe": LiteGlobe("Offices in Jakarta, Tokyo and Sydney", places: [jakarta, tokyo, sydney], arcs: arcs)
      case "effect-landing": landing
      case "effect-buttons": buttons
      default: text
      }
    }
    .padding(LiteTokens.Space.s4)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }

  private var arcs: [LiteGlobeArc] { [LiteGlobeArc(from: jakarta, to: tokyo), LiteGlobeArc(from: jakarta, to: sydney)] }

  @ViewBuilder
  private var text: some View {
    LiteTextReveal("Words that come in one after the other, once they are on the screen.").font(.title2.bold())
    LiteTextReveal("Words that get their color while people scroll down the page.", progress: 0.5).font(.title3)
    LiteTextShimmer("Looking through 24 files").font(.headline)
    ForEach(LiteGradientTone.allCases, id: \.self) { tone in LiteGradientText("Build it once", tone: tone).font(.title.bold()) }
    LiteTextScramble("Unlocked in 3 seconds").font(.title3.monospaced())
    LiteTextMorph("Saving").font(.title2.bold())
    HStack(spacing: 0) {
      Text("Made for ")
      LiteTypewriter(["designers", "developers"])
    }
    .font(.title2)
  }

  @ViewBuilder
  private var rows: some View {
    LiteMarquee(duration: 20) { chips }
    LiteMarquee(duration: 20, isReversed: true) { chips }
    LiteAnimatedList(notes) { note in
      VStack(alignment: .leading) {
        Text(note.title).font(.headline)
        Text(note.text).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
      .background(LiteTokens.Color.surface, in: RoundedRectangle(cornerRadius: 12))
    }
    LiteBlurFade(delay: 0.1) { Text("Comes in soft and gets sharp").font(.title3) }
    LiteOrbitingCircles {
      LiteOrbitRing(radius: 0.42) { ForEach(["cloud", "bolt", "leaf", "star"], id: \.self) { mark($0) } }
      LiteOrbitRing(radius: 0.24, isReversed: true) { ForEach(["heart", "bell"], id: \.self) { mark($0) } }
    } center: {
      mark("sparkles")
    }
    .frame(width: 260)
  }

  private var chips: some View {
    ForEach(["Northwind", "Acme", "Lumen", "Harbor", "Fieldnote"], id: \.self) { name in
      Text(name)
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.vertical, LiteTokens.Space.s2)
        .background(LiteTokens.Color.surface, in: Capsule())
    }
  }

  private func mark(_ name: String) -> some View {
    Image(systemName: name)
      .frame(width: 44, height: 44)
      .background(LiteTokens.Color.bg, in: Circle())
      .overlay { Circle().strokeBorder(LiteTokens.Color.line) }
  }

  @ViewBuilder
  private var beams: some View {
    LiteAnimatedBeam([
      LiteBeam(from: "files", to: "app", curve: 40), LiteBeam(from: "mail", to: "app"), LiteBeam(from: "chat", to: "app", curve: -40),
      LiteBeam(from: "app", to: "you"),
    ]) {
      HStack {
        VStack(spacing: LiteTokens.Space.s6) {
          mark("folder").liteBeamEnd("files")
          mark("envelope").liteBeamEnd("mail")
          mark("message").liteBeamEnd("chat")
        }
        Spacer()
        mark("sparkles").liteBeamEnd("app")
        Spacer()
        mark("person").liteBeamEnd("you")
      }
    }
    Text("A card with light around it")
      .frame(maxWidth: .infinity)
      .padding(LiteTokens.Space.s6)
      .background(LiteTokens.Color.bg, in: RoundedRectangle(cornerRadius: 12))
      .overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(LiteTokens.Color.line) }
      .liteBorderBeam(cornerRadius: 12)
      .liteBorderBeam(cornerRadius: 12, offset: 0.5)
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        ForEach(1..<16, id: \.self) { Text("Line \($0) of a long text that scrolls on under the blur") }
      }
    }
    .frame(height: 260)
    .overlay(alignment: .bottom) { LiteProgressiveBlur() }
  }

  @ViewBuilder
  private var backgrounds: some View {
    panel { LiteDotPattern(shines: true) }
    panel { LiteGridPattern(squares: [LiteGridSquare(column: 3, row: 1), LiteGridSquare(column: 5, row: 2)], fade: .bottom) }
    panel { LiteParticles() }
    panel { Color.clear }
      .liteConfetti(trigger: party)
      .task {
        // Again and again, so that there is some in the picture.
        while !Task.isCancelled {
          party += 1
          try? await Task.sleep(nanoseconds: 1_000_000_000)
        }
      }
  }

  private func panel<Back: View>(@ViewBuilder _ back: () -> Back) -> some View {
    Text("Something in front")
      .font(.headline)
      .frame(maxWidth: .infinity, minHeight: 140)
      .background(content: back)
      .overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(LiteTokens.Color.line) }
  }

  @ViewBuilder
  private var landing: some View {
    LiteBentoGrid(rowHeight: 120) {
      LiteBentoCard("Plans that adapt", description: "Change one date and the rest follows.", systemImage: "calendar", columns: 2) { LiteDotPattern() }
      LiteBentoCard("Fast", description: "Opens in a blink.", systemImage: "bolt") {}
      LiteBentoCard("Private", description: "Your notes stay yours.", systemImage: "lock", action: {}) {}
    }
    LiteTestimonialCard(
      "We moved the whole team in one afternoon, and nobody asked to go back.",
      person: LitePerson(id: "ayu", name: "Ayu Pratama", details: "Head of design, Northwind"), rating: 5
    )
    #if os(macOS)
    LiteTestimonialCard("It just works.", person: LitePerson(id: "budi", name: "Budi Santoso", details: "Engineer"), size: .large)
      .frame(maxWidth: .infinity)
    #endif
  }

  @ViewBuilder
  private var buttons: some View {
    LiteShimmerButton("Start for free") {}
    LiteShimmerButton("Start for free", fullWidth: true) {}
    LiteShimmerButton("Not yet") {}.disabled(true)
    #if os(macOS)
    LiteMagneticButton("Come closer") {}
    LiteSpotlightCard { Text("The light follows the pointer").frame(maxWidth: .infinity, minHeight: 80) }
    LiteTiltCard { Text("Leans towards the pointer").frame(maxWidth: .infinity, minHeight: 120) }
    #endif
  }
}
