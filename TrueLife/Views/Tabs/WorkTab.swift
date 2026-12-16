import SwiftUI

struct WorkTab: View {
    @Environment(GameStore.self) var store
    @State var confirmQuit = false
    @State var confirmDropOut = false

    var body: some View {
        let c = store.character
        let engine = store.engine
        SheetBody {
            if c.age < 5 {
                Card {
                    Text("You're too young for school or work. Enjoy naptime.")
                        .font(Theme.font(16))
                        .foregroundStyle(Theme.muted)
                }
            }

            schoolSection(c)

            if engine.canEnrollInCollege(c) {
                Card(title: "College") {
                    Text("Four years, $9,000 a year in tuition. A degree opens up better jobs.")
                        .font(Theme.font(14))
                        .foregroundStyle(Theme.muted)
                    Menu {
                        ForEach(WorldData.majors, id: \.self) { major in
                            Button(major) {
                                store.run { engine, state in engine.enrollInCollege(major: major, &state) }
                            }
                        }
                    } label: {
                        Text("Enroll in College…")
                            .font(Theme.font(17, .heavy))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                            .background(Theme.coral, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                }
            }

            if c.age >= 18 && !c.education.hasDiploma && !c.education.inSchool {
                ActionRow(symbol: "doc.text", title: "Equivalency Exam", subtitle: "Earn a high school diploma · $200", tag: "\(Fmt.minus)15 ⚡︎") {
                    store.run { engine, state in engine.takeEquivalencyExam(&state) }
                }
            }

            jobSection(c)

            if c.age >= 55 && !c.retired {
                ActionRow(symbol: "sun.horizon", title: "Retire", subtitle: c.employment != nil ? "Pension: 40% of your salary" : "Stop looking for work") {
                    store.run { engine, state in engine.retire(&state) }
                }
            }

            if c.age >= 13 && !c.retired {
                listings(c)
            }
        }
        .confirmationDialog("Quit your job?", isPresented: $confirmQuit, titleVisibility: .visible) {
            Button("Quit", role: .destructive) {
                store.run { engine, state in engine.quitJob(&state) }
            }
        }
        .confirmationDialog("Drop out of school?", isPresented: $confirmDropOut, titleVisibility: .visible) {
            Button("Drop Out", role: .destructive) {
                store.run { engine, state in engine.dropOut(&state) }
            }
        }
    }

    @ViewBuilder
    private func schoolSection(_ c: Character) -> some View {
        let ed = c.education
        if ed.inSchool || ed.stage == .college {
            Card(title: "School") {
                Text(ed.stage == .college ? "College · Year \(ed.collegeYear + 1) of 4" : ed.stage.label)
                    .font(Theme.font(20, .heavy))
                    .foregroundStyle(Theme.text)
                if ed.stage == .college, let major = ed.major {
                    Text("Major: \(major)")
                        .font(Theme.font(14))
                        .foregroundStyle(Theme.muted)
                }
                StatRow(label: "Grades", value: ed.grades)
            }
            ActionRow(symbol: "pencil.and.list.clipboard", title: "Study Hard", subtitle: "Raise your grades", tag: "\(Fmt.minus)15 ⚡︎") {
                store.run { engine, state in engine.studyHard(&state) }
            }
            ActionRow(symbol: "figure.walk.departure", title: "Skip Class", subtitle: "Fun now, worse grades later", tint: Theme.yellow) {
                store.run { engine, state in engine.skipClass(&state) }
            }
            if ed.stage == .college || c.age >= 16 {
                ActionRow(symbol: "xmark.circle", title: "Drop Out", subtitle: ed.stage == .college ? "Leave college without a degree" : "Leave high school without a diploma", tint: Theme.muted) {
                    confirmDropOut = true
                }
            }
        }
    }

    @ViewBuilder
    private func jobSection(_ c: Character) -> some View {
        if let e = c.employment {
            Card(title: "Your Job") {
                Text(e.title)
                    .font(Theme.font(20, .heavy))
                    .foregroundStyle(Theme.text)
                InfoLine(label: "Salary", value: "\(Fmt.money(e.salary))/yr", valueColor: Theme.green)
                InfoLine(label: "Years here", value: "\(e.years)")
                StatRow(label: "Perform.", value: e.performance)
            }
            ActionRow(symbol: "bolt.fill", title: "Work Harder", subtitle: "Boost your performance", tag: "\(Fmt.minus)15 ⚡︎") {
                store.run { engine, state in engine.workHarder(&state) }
            }
            ActionRow(symbol: "chart.line.uptrend.xyaxis", title: "Ask for a Promotion", subtitle: e.canPromote ? "Once a year. Better odds with high performance." : "You're at the top of this ladder.", enabled: e.canPromote && !e.askedForPromotionThisYear) {
                store.run { engine, state in engine.askForPromotion(&state) }
            }
            ActionRow(symbol: "door.left.hand.open", title: "Quit", tint: Theme.muted) {
                confirmQuit = true
            }
        } else if c.retired {
            Card(title: "Retired") {
                Text(c.pension > 0 ? "Your pension pays \(Fmt.money(c.pension)) a year." : "You're enjoying retirement.")
                    .font(Theme.font(16))
                    .foregroundStyle(Theme.text)
            }
        }
    }

    @ViewBuilder
    private func listings(_ c: Character) -> some View {
        let jobs = store.engine.jobListings(store.state)
        Card(title: c.age < 18 ? "Part-time openings" : "Job openings") {
            if jobs.isEmpty {
                Text("No openings right now. Check back next year.")
                    .font(Theme.font(15))
                    .foregroundStyle(Theme.muted)
            }
            ForEach(jobs) { job in
                let blocker = store.engine.blocker(for: job, c)
                Button {
                    store.run { engine, state in engine.apply(to: job, &state) }
                } label: {
                    HStack(spacing: 10) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(job.title)
                                .font(Theme.font(16, .bold))
                                .foregroundStyle(Theme.text)
                            Text(blocker ?? requirementText(job))
                                .font(Theme.font(13))
                                .foregroundStyle(blocker == nil ? Theme.muted : Theme.yellow)
                        }
                        Spacer()
                        Text("\(Fmt.moneyShort(job.salary))/yr")
                            .font(Theme.font(15, .bold))
                            .foregroundStyle(Theme.green)
                    }
                    .padding(.vertical, 6)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .disabled(blocker != nil)
                .opacity(blocker == nil ? 1 : 0.6)
                if job.id != jobs.last?.id {
                    Rectangle().fill(Theme.divider).frame(height: 1)
                }
            }
            Text("Tap a job to apply. New openings every year.")
                .font(Theme.font(12))
                .foregroundStyle(Theme.muted)
        }
    }

    private func requirementText(_ job: Job) -> String {
        var parts: [String] = []
        if job.partTime { parts.append("Part-time") }
        if job.minSmarts > 0 { parts.append("Smarts \(job.minSmarts)+") }
        if job.minCharm > 0 { parts.append("Charm \(job.minCharm)+") }
        if parts.isEmpty { parts.append("No experience needed") }
        return parts.joined(separator: " · ")
    }
}
