// swift-tools-version: 5.9
// The app of gallery.sh, which takes pictures of every component and block on CI. It uses the package at the root as an app does.
import PackageDescription

let package = Package(
  name: "LiteGallery",
  platforms: [.iOS(.v16), .macOS(.v13)],
  dependencies: [
    .package(name: "LiteDS", path: "../../..")
  ],
  targets: [
    .executableTarget(
      name: "LiteGallery",
      dependencies: [
        .product(name: "LiteDS", package: "LiteDS"),
        .product(name: "LiteDSComponents", package: "LiteDS"),
        .product(name: "LiteDSBlocks", package: "LiteDS"),
      ]
    )
  ]
)
