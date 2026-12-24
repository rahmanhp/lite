// swift-tools-version: 5.9
// The Lite components for iOS, iPadOS and macOS while they are being built: apps can't see this manifest, only the one at
// the root of the repository. The target moves there with the release that ships it.
import PackageDescription

let package = Package(
  name: "LiteDSComponents",
  platforms: [.iOS(.v16), .macOS(.v13)],
  products: [
    .library(name: "LiteDSComponents", targets: ["LiteDSComponents"])
  ],
  dependencies: [
    .package(name: "LiteDS", path: "../..")
  ],
  targets: [
    .target(name: "LiteDSComponents", dependencies: ["LiteDS"]),
    // The app of gallery.sh, which takes pictures of every component on CI.
    .executableTarget(name: "LiteGallery", dependencies: ["LiteDS", "LiteDSComponents"], path: "Gallery", exclude: ["gallery.sh"]),
    .testTarget(name: "LiteDSComponentsTests", dependencies: ["LiteDSComponents"]),
  ]
)
