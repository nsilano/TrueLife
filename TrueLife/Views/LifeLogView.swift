import SwiftUI

/// The scrolling story of your life, newest at the bottom.
struct LifeLogView: View {
    let log: [LogYear]

    private var entryCount: Int {
        log.reduce(0) { $0 + $1.entries.count } + log.count
    }

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 0) {
                    ForEach(log) { year in
                        YearSection(year: year)
                    }
                    Color.clear.frame(height: 40).id("bottom")
                }
                .padding(.horizontal, 18)
                .padding(.top, 14)
            }
            .defaultScrollAnchor(.bottom)
            .scrollIndicators(.hidden)
            .onChange(of: entryCount) {
                withAnimation(.easeOut(duration: 0.3)) {
                    proxy.scrollTo("bottom", anchor: .bottom)
                }
            }
            .onAppear {
                proxy.scrollTo("bottom", anchor: .bottom)
            }
        }
    }
}

private struct YearSection: View {
    let year: LogYear

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Age \(year.age)")
                .font(Theme.font(17, .heavy))
                .foregroundStyle(Theme.coral)
                .padding(.top, 10)
            ForEach(year.entries) { entry in
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.text)
                        .font(Theme.font(16))
                        .foregroundStyle(Theme.text)
                        .fixedSize(horizontal: false, vertical: true)
                    if let detail = entry.detail {
                        Text(detail)
                            .font(Theme.font(12))
                            .foregroundStyle(Theme.muted)
                    }
                }
            }
        }
        .padding(.bottom, 8)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
