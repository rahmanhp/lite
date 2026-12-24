// swift-tools-version: 5.9
// Lite for Swift Package Manager. It has to sit at the root of the repository; the sources are in native/apple. The
// version is the vX.Y.Z tag of the release.
import PackageDescription

let package = Package(
  name: "LiteDS",
  platforms: [.iOS(.v16), .macOS(.v13)],
  products: [
    .library(name: "LiteDS", targets: ["LiteDS"]),
    .library(name: "LiteDSComponents", targets: ["LiteDSComponents"]),
    .library(name: "LiteDSBlocks", targets: ["LiteDSBlocks"]),
  ],
  targets: [
    .target(name: "LiteDS", path: "native/apple/Sources/LiteDS"),
    .target(name: "LiteDSComponents", dependencies: ["LiteDS"], path: "native/apple/Sources/LiteDSComponents"),
    .target(name: "LiteDSBlocks", dependencies: ["LiteDS", "LiteDSComponents"], path: "native/apple/Sources/LiteDSBlocks"),
    .testTarget(name: "LiteDSTests", dependencies: ["LiteDS"], path: "native/apple/Tests/LiteDSTests"),
    .testTarget(
      name: "LiteDSComponentsTests",
      dependencies: ["LiteDSComponents"],
      path: "native/apple/Tests/LiteDSComponentsTests"
    ),
    .testTarget(name: "LiteDSBlocksTests", dependencies: ["LiteDSBlocks"], path: "native/apple/Tests/LiteDSBlocksTests"),
  ]
)
