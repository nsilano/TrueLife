// swift-tools-version:5.9
// Builds the game engine (TrueLife/Core) on its own so it can be unit-tested
// with `swift test` on a Mac or Linux. The iPhone app itself is built from
// TrueLife.xcodeproj.
import PackageDescription

let package = Package(
    name: "LifeSimCore",
    platforms: [.macOS(.v14), .iOS(.v17)],
    products: [
        .library(name: "LifeSimCore", targets: ["LifeSimCore"]),
    ],
    targets: [
        .target(name: "LifeSimCore", path: "TrueLife/Core"),
        .testTarget(name: "LifeSimCoreTests", dependencies: ["LifeSimCore"], path: "Tests/LifeSimCoreTests"),
    ]
)
