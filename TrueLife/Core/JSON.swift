import Foundation

/// Order-preserving JSON value used to read the static game tables (world.json).
/// Reading tables as JSON keeps the Swift engine 1:1 with the web version's data.
public enum JSON {
    case null
    case bool(Bool)
    case num(Double)
    case str(String)
    case arr([JSON])
    case obj([(String, JSON)])

    public subscript(_ key: String) -> JSON {
        if case .obj(let kv) = self { for (k, v) in kv where k == key { return v } }
        return .null
    }
    public subscript(_ i: Int) -> JSON {
        if case .arr(let a) = self, i >= 0, i < a.count { return a[i] }
        return .null
    }
    public var isNull: Bool { if case .null = self { return true }; return false }
    public var int: Int { if case .num(let d) = self { return Int(d) }; if case .bool(let b) = self { return b ? 1 : 0 }; return 0 }
    public var intOpt: Int? { if case .num(let d) = self { return Int(d) }; return nil }
    public var double: Double { if case .num(let d) = self { return d }; return 0 }
    public var doubleOpt: Double? { if case .num(let d) = self { return d }; return nil }
    public var string: String { if case .str(let s) = self { return s }; return "" }
    public var stringOpt: String? { if case .str(let s) = self { return s }; return nil }
    public var bool: Bool { if case .bool(let b) = self { return b }; if case .num(let d) = self { return d != 0 }; return false }
    public var array: [JSON] { if case .arr(let a) = self { return a }; return [] }
    public var strings: [String] { array.map { $0.string } }
    public var ints: [Int] { array.map { $0.int } }
    public var pairs: [(String, JSON)] { if case .obj(let kv) = self { return kv }; return [] }
    public var keys: [String] { pairs.map { $0.0 } }
    public var values: [JSON] { pairs.map { $0.1 } }
    public func has(_ key: String) -> Bool { !self[key].isNull }
}

/// Minimal order-preserving JSON parser.
struct JSONParser {
    private let b: [UInt8]
    private var i = 0
    init(_ data: Data) { b = [UInt8](data) }

    static func parse(_ data: Data) throws -> JSON {
        var p = JSONParser(data)
        return try p.value()
    }

    struct Failure: Error, CustomStringConvertible { var description: String }

    private mutating func ws() { while i < b.count, b[i] == 32 || b[i] == 10 || b[i] == 13 || b[i] == 9 { i += 1 } }

    private mutating func value() throws -> JSON {
        ws()
        guard i < b.count else { throw Failure(description: "unexpected end") }
        switch b[i] {
        case UInt8(ascii: "{"):
            i += 1; var kv: [(String, JSON)] = []
            ws(); if b[i] == UInt8(ascii: "}") { i += 1; return .obj(kv) }
            while true {
                ws(); let k = try string(); ws()
                guard b[i] == UInt8(ascii: ":") else { throw Failure(description: "expected : at \(i)") }
                i += 1; kv.append((k, try value())); ws()
                if b[i] == UInt8(ascii: ",") { i += 1; continue }
                if b[i] == UInt8(ascii: "}") { i += 1; return .obj(kv) }
                throw Failure(description: "bad object at \(i)")
            }
        case UInt8(ascii: "["):
            i += 1; var a: [JSON] = []
            ws(); if b[i] == UInt8(ascii: "]") { i += 1; return .arr(a) }
            while true {
                a.append(try value()); ws()
                if b[i] == UInt8(ascii: ",") { i += 1; continue }
                if b[i] == UInt8(ascii: "]") { i += 1; return .arr(a) }
                throw Failure(description: "bad array at \(i)")
            }
        case UInt8(ascii: "\""): return .str(try string())
        case UInt8(ascii: "t"): i += 4; return .bool(true)
        case UInt8(ascii: "f"): i += 5; return .bool(false)
        case UInt8(ascii: "n"): i += 4; return .null
        default:
            let s = i
            while i < b.count, "+-0123456789.eE".utf8.contains(b[i]) { i += 1 }
            guard let d = Double(String(decoding: b[s..<i], as: UTF8.self)) else { throw Failure(description: "bad number at \(s)") }
            return .num(d)
        }
    }

    private mutating func string() throws -> String {
        guard b[i] == UInt8(ascii: "\"") else { throw Failure(description: "expected string at \(i)") }
        i += 1; var out = [UInt8]()
        while i < b.count, b[i] != UInt8(ascii: "\"") {
            if b[i] == UInt8(ascii: "\\") {
                i += 1
                switch b[i] {
                case UInt8(ascii: "n"): out.append(10)
                case UInt8(ascii: "t"): out.append(9)
                case UInt8(ascii: "r"): out.append(13)
                case UInt8(ascii: "b"): out.append(8)
                case UInt8(ascii: "f"): out.append(12)
                case UInt8(ascii: "u"):
                    var code = UInt32(String(decoding: b[(i + 1)...(i + 4)], as: UTF8.self), radix: 16) ?? 63
                    i += 4
                    if code >= 0xD800, code < 0xDC00, i + 6 < b.count, b[i + 1] == UInt8(ascii: "\\") {
                        let lo = UInt32(String(decoding: b[(i + 3)...(i + 6)], as: UTF8.self), radix: 16) ?? 0
                        code = 0x10000 + ((code - 0xD800) << 10) + (lo - 0xDC00); i += 6
                    }
                    out.append(contentsOf: Array(String(UnicodeScalar(code) ?? "?").utf8))
                default: out.append(b[i])
                }
                i += 1
            } else { out.append(b[i]); i += 1 }
        }
        i += 1
        return String(decoding: out, as: UTF8.self)
    }
}
