import SwiftUI
import XCTest

// Not `@testable`: only what an app can reach.
import LiteDS

#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

final class LiteTokensTests: XCTestCase {
  func testPrimitive() {
    XCTAssertEqual(hex(LiteTokens.Primitive.blue600, dark: false), "1955FFFF")
  }

  func testColorsFollowLightAndDark() {
    XCTAssertEqual(hex(LiteTokens.Color.bg, dark: false), "FFFFFFFF")
    XCTAssertEqual(hex(LiteTokens.Color.bg, dark: true), "0A0A0AFF")
    XCTAssertEqual(hex(LiteTokens.Color.materialScrim, dark: false), "00000066")
    XCTAssertEqual(hex(LiteTokens.Color.materialScrim, dark: true), "00000099")
  }

  func testPlatformValues() {
    XCTAssertEqual(LiteTokens.Space.s4, 16)
    #if os(macOS)
    XCTAssertEqual(LiteTokens.Platform.sizeTarget, 28)
    #else
    XCTAssertEqual(LiteTokens.Platform.sizeTarget, 44)
    #endif
  }

  func testSprings() {
    XCTAssertEqual(LiteTokens.Spring.snappy, Animation.spring(response: 0.3, dampingFraction: 1))
    XCTAssertEqual(LiteTokens.Spring.gentle, Animation.spring(response: 0.5, dampingFraction: 0.85))
    XCTAssertEqual(LiteTokens.Platform.motionLoop, 1.5)
  }

  /// `RRGGBBAA` of a color as the system shows it in Light or Dark.
  private func hex(_ color: Color, dark: Bool) -> String {
    var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
    #if canImport(UIKit)
    UIColor(color)
      .resolvedColor(with: UITraitCollection(userInterfaceStyle: dark ? .dark : .light))
      .getRed(&r, green: &g, blue: &b, alpha: &a)
    #elseif canImport(AppKit)
    NSAppearance(named: dark ? .darkAqua : .aqua)!.performAsCurrentDrawingAppearance {
      NSColor(color).usingColorSpace(.sRGB)!.getRed(&r, green: &g, blue: &b, alpha: &a)
    }
    #endif
    return [r, g, b, a].map { String(format: "%02X", Int(($0 * 255).rounded())) }.joined()
  }
}
