import SwiftUI
import CoreText
import UIKit

/// Concept H "Midnight" palette and type.
enum Theme {
    static let background = Color(hex: 0x0E1A2B)
    static let panel = Color(hex: 0x13233A)        // header, tab bar, cards
    static let divider = Color(hex: 0x1F3554)      // dividers, bar tracks
    static let statsBackground = Color(hex: 0x0A1422)
    static let text = Color(hex: 0xE6EDF7)
    static let muted = Color(hex: 0x8FA6C4)
    static let coral = Color(hex: 0xFF7A59)
    static let green = Color(hex: 0x5EE6A8)
    static let yellow = Color(hex: 0xFFC857)

    /// Stat bar color by value: green when healthy, yellow when middling, coral when low.
    static func barColor(_ value: Int) -> Color {
        switch value {
        case 50...: return green
        case 25..<50: return yellow
        default: return coral
        }
    }

    /// Baloo 2 at the given size/weight, or SF Rounded if the font isn't bundled.
    static func font(_ size: CGFloat, _ weight: Font.Weight = .medium) -> Font {
        if FontLoader.isAvailable {
            return .custom(FontLoader.postScriptName(for: weight), size: size)
        }
        return .system(size: size, weight: weight, design: .rounded)
    }
}

/// Everything eases in and out instead of snapping. Web twin: `MOTION` in web/src/ui.js; keep the numbers the same (seconds here).
@MainActor
enum Motion {
    static let open = 0.44, close = 0.24, swapWait = 0.08, row = 0.26
    static let bar = 0.75, barFast = 0.3, barHold = 0.35, barWait = 0.22, log = 0.38
    /// Settings → Accessibility → Reduce Motion: things only fade, and bars go straight to their value.
    static var calm: Bool { off || UIAccessibility.isReduceMotionEnabled }
    /// The game's own switch: Main Menu → Settings → Animations.
    static var off = false
    static func ease(_ d: Double) -> Animation { .timingCurve(0.2, 0.8, 0.25, 1, duration: d) }

    /// How a prompt arrives and leaves. Good news springs up, bad news drops in, love beats, everything else rises.
    static func popup(_ kind: String = "") -> AnyTransition {
        if calm { return .opacity }
        let arrive: AnyTransition
        switch kind {
        case "yes": arrive = move(34, 0.78, .spring(response: 0.42, dampingFraction: 0.62))
        case "no": arrive = move(-46, 0.96, .spring(response: 0.4, dampingFraction: 0.66))
        case "love": arrive = move(0, 0.8, .spring(response: 0.36, dampingFraction: 0.45))
        default: arrive = move(30, 0.9, .spring(response: 0.42, dampingFraction: 0.78))
        }
        return .asymmetric(insertion: arrive, removal: AnyTransition.offset(y: 18).combined(with: .scale(scale: 0.93)).combined(with: .opacity).animation(.easeIn(duration: close)))
    }
    private static func move(_ y: CGFloat, _ scale: CGFloat, _ a: Animation) -> AnyTransition {
        AnyTransition.offset(y: y).combined(with: .scale(scale: scale)).combined(with: .opacity).animation(a.delay(swapWait))
    }
}

/// Registers the bundled Baloo 2 font files at launch (no Info.plist entry needed).
enum FontLoader {
    private static let files = ["Baloo2-Medium", "Baloo2-SemiBold", "Baloo2-Bold", "Baloo2-ExtraBold"]
    private(set) static var isAvailable = false

    static func registerFonts() {
        for name in files {
            guard let url = Bundle.main.url(forResource: name, withExtension: "ttf") else { continue }
            CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        }
        isAvailable = UIFont(name: "Baloo2-ExtraBold", size: 12) != nil
    }

    static func postScriptName(for weight: Font.Weight) -> String {
        switch weight {
        case .heavy, .black: return "Baloo2-ExtraBold"
        case .bold: return "Baloo2-Bold"
        case .semibold: return "Baloo2-SemiBold"
        default: return "Baloo2-Medium"
        }
    }
}

extension Color {
    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}
