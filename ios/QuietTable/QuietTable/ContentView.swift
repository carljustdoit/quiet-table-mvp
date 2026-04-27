import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            HomeView()
                .tabItem {
                    Label("找人", systemImage: "person.2")
                }

            CreateMealView()
                .tabItem {
                    Label("发起", systemImage: "plus.circle")
                }

            ProfileView()
                .tabItem {
                    Label("我的", systemImage: "person.crop.circle")
                }
        }
        .tint(.primary)
    }
}

private struct HomeView: View {
    @EnvironmentObject private var store: MealStore
    @State private var showQuestions = false
    @State private var stepIndex = 0
    @State private var answers = SearchAnswers()
    @State private var resultSet: ResultSet?

    private let questions = ["什么时候？", "在哪儿？", "几个人？", "什么感觉？"]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    VStack(alignment: .leading, spacing: 14) {
                        Text("找饭搭子")
                            .font(.system(size: 42, weight: .bold, design: .rounded))

                        Button {
                            answers = SearchAnswers()
                            stepIndex = 0
                            showQuestions = true
                        } label: {
                            Label("帮我找人", systemImage: "magnifyingglass")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(PrimaryButtonStyle())
                    }

                    if let resultSet {
                        ResultsSection(resultSet: resultSet)
                    } else {
                        VStack(alignment: .leading, spacing: 12) {
                            Text("现在附近")
                                .font(.title3.bold())

                            ForEach(store.previewPlans()) { plan in
                                MealPlanCard(plan: plan)
                            }
                        }
                    }
                }
                .padding(20)
            }
            .background(AppTheme.background.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        resultSet = nil
                    } label: {
                        Image(systemName: "arrow.clockwise")
                    }
                    .accessibilityLabel("重新开始")
                }
            }
            .sheet(isPresented: $showQuestions) {
                QuestionSheet(
                    title: questions[stepIndex],
                    stepIndex: stepIndex,
                    totalSteps: questions.count,
                    answers: $answers,
                    onBack: goBack,
                    onNext: goNext
                )
                .presentationDetents([.medium, .large])
            }
        }
    }

    private func goBack() {
        if stepIndex == 0 {
            showQuestions = false
            return
        }
        stepIndex -= 1
    }

    private func goNext() {
        if stepIndex == questions.count - 1 {
            resultSet = store.buildResults(for: answers)
            showQuestions = false
            return
        }
        stepIndex += 1
    }
}

private struct QuestionSheet: View {
    let title: String
    let stepIndex: Int
    let totalSteps: Int
    @Binding var answers: SearchAnswers
    let onBack: () -> Void
    let onNext: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Capsule()
                .fill(Color.secondary.opacity(0.25))
                .frame(width: 44, height: 5)
                .frame(maxWidth: .infinity)

            Text(title)
                .font(.largeTitle.bold())

            Text("\(stepIndex + 1) / \(totalSteps)")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.secondary)

            optionContent

            Spacer(minLength: 0)

            HStack(spacing: 12) {
                Button(stepIndex == 0 ? "先不了" : "上一步", action: onBack)
                    .buttonStyle(SecondaryButtonStyle())

                Button(stepIndex == totalSteps - 1 ? "看谁在" : "下一步", action: onNext)
                    .buttonStyle(PrimaryButtonStyle())
            }
        }
        .padding(20)
        .background(AppTheme.background)
    }

    @ViewBuilder
    private var optionContent: some View {
        switch stepIndex {
        case 0:
            OptionGrid(options: MealType.allCases, selection: $answers.mealType)
        case 1:
            OptionGrid(options: Neighborhood.allCases, selection: $answers.neighborhood)
        case 2:
            OptionGrid(options: MealFormat.allCases, selection: $answers.format)
        default:
            OptionGrid(options: MealPace.allCases, selection: $answers.pace)
        }
    }
}

private struct OptionGrid<Option: Identifiable & Equatable>: View {
    let options: [Option]
    @Binding var selection: Option

    var body: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 136), spacing: 10)], spacing: 10) {
            ForEach(options) { option in
                Button {
                    selection = option
                } label: {
                    Text(label(for: option))
                        .font(.headline)
                        .frame(maxWidth: .infinity, minHeight: 48)
                }
                .buttonStyle(ChoiceButtonStyle(isSelected: option == selection))
            }
        }
    }

    private func label(for option: Option) -> String {
        if let item = option as? MealType { return item.label }
        if let item = option as? Neighborhood { return item.label }
        if let item = option as? MealFormat { return item.label }
        if let item = option as? MealPace { return item.label }
        return String(describing: option.id)
    }
}

private struct ResultsSection: View {
    @EnvironmentObject private var store: MealStore
    let resultSet: ResultSet

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                Text(resultSet.title)
                    .font(.title2.bold())
                Text(resultSet.subtitle.isEmpty ? "先看看谁能一起吃" : resultSet.subtitle)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }

            let visiblePlans = resultSet.hasExact ? resultSet.exact : resultSet.nearby
            ForEach(visiblePlans) { plan in
                MealPlanCard(plan: plan)
            }

            if !resultSet.hasExact {
                NavigationLink {
                    CreateMealView()
                } label: {
                    Label("发起一个", systemImage: "plus")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(PrimaryButtonStyle())
            }
        }
    }
}

private struct MealPlanCard: View {
    @EnvironmentObject private var store: MealStore
    let plan: MealPlan

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(plan.host)
                        .font(.title3.bold())
                    Text("\(plan.mealType.label) · \(plan.timeText)")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }

                Spacer()

                Text(plan.statusText(for: store.profile.displayName))
                    .font(.caption.weight(.semibold))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(AppTheme.softFill)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
            }

            HStack(spacing: 8) {
                Label(plan.placeText, systemImage: "mappin.and.ellipse")
                Label(plan.format.label, systemImage: "person.2")
            }
            .font(.subheadline)
            .foregroundStyle(.secondary)

            HStack(spacing: 8) {
                Chip(text: plan.pace.label)
                Chip(text: plan.preferences.gender.label)
                Chip(text: plan.preferences.language.label)
            }

            if !plan.note.isEmpty {
                Text(plan.note)
                    .font(.body)
            }

            if plan.host == store.profile.displayName && !plan.pendingRequests.isEmpty {
                VStack(spacing: 8) {
                    ForEach(plan.pendingRequests, id: \.self) { requester in
                        HStack {
                            Text(requester)
                                .font(.headline)
                            Spacer()
                            Button("同意") {
                                store.approve(requester, for: plan)
                            }
                            .buttonStyle(CompactButtonStyle())
                            Button("婉拒") {
                                store.decline(requester, for: plan)
                            }
                            .buttonStyle(CompactButtonStyle())
                        }
                    }
                }
            } else if plan.host != store.profile.displayName {
                Button {
                    store.requestJoin(plan)
                } label: {
                    Label(plan.statusText(for: store.profile.displayName), systemImage: "hand.raised")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(SecondaryButtonStyle())
                .disabled(plan.isFull || plan.pendingRequests.contains(store.profile.displayName) || plan.joinedBy.contains(store.profile.displayName))
            }
        }
        .padding(14)
        .background(Color.white.opacity(0.82))
        .clipShape(RoundedRectangle(cornerRadius: 8))
        .overlay(
            RoundedRectangle(cornerRadius: 8)
                .stroke(Color.black.opacity(0.06))
        )
    }
}

private struct CreateMealView: View {
    @EnvironmentObject private var store: MealStore
    @State private var mealType: MealType = .lunch
    @State private var neighborhood: Neighborhood = .bellevue
    @State private var startsAt = Calendar.current.date(byAdding: .minute, value: 45, to: Date()) ?? Date()
    @State private var venue = ""
    @State private var pace: MealPace = .quiet
    @State private var format: MealFormat = .oneToOne
    @State private var spots = 1
    @State private var gender: GenderPreference = .any
    @State private var language: LanguagePreference = .mandarinEnglish
    @State private var note = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("饭") {
                    Picker("哪顿", selection: $mealType) {
                        ForEach(MealType.allCases.filter { $0 != .any }) { item in
                            Text(item.label).tag(item)
                        }
                    }

                    Picker("地点", selection: $neighborhood) {
                        ForEach(Neighborhood.allCases.filter { $0 != .any }) { item in
                            Text(item.label).tag(item)
                        }
                    }

                    DatePicker("时间", selection: $startsAt, displayedComponents: [.date, .hourAndMinute])
                    TextField("店名，可空", text: $venue)
                }

                Section("感觉") {
                    Picker("人数", selection: $format) {
                        ForEach(MealFormat.allCases.filter { $0 != .any }) { item in
                            Text(item.label).tag(item)
                        }
                    }

                    Stepper("空位 \(spots)", value: $spots, in: 1...3)

                    Picker("节奏", selection: $pace) {
                        ForEach(MealPace.allCases.filter { $0 != .any }) { item in
                            Text(item.label).tag(item)
                        }
                    }
                }

                Section("谁可以来") {
                    Picker("性别", selection: $gender) {
                        ForEach(GenderPreference.allCases) { item in
                            Text(item.label).tag(item)
                        }
                    }

                    Picker("语言", selection: $language) {
                        ForEach(LanguagePreference.allCases) { item in
                            Text(item.label).tag(item)
                        }
                    }
                }

                Section("一句话") {
                    TextField("比如：安静吃个饭", text: $note)
                }

                Button {
                    store.createPlan(
                        mealType: mealType,
                        neighborhood: neighborhood,
                        startsAt: startsAt,
                        venue: venue,
                        pace: pace,
                        format: format,
                        spots: spots,
                        gender: gender,
                        language: language,
                        note: note
                    )
                    note = ""
                    venue = ""
                } label: {
                    Label("发起", systemImage: "plus.circle.fill")
                }
            }
            .navigationTitle("发起饭局")
        }
    }
}

private struct ProfileView: View {
    @EnvironmentObject private var store: MealStore
    @State private var draft = Profile()

    var body: some View {
        NavigationStack {
            Form {
                Section("资料") {
                    TextField("昵称", text: $draft.displayName)
                    Picker("默认区域", selection: $draft.homeNeighborhood) {
                        ForEach(Neighborhood.allCases.filter { $0 != .any }) { item in
                            Text(item.label).tag(item)
                        }
                    }
                    Picker("默认语言", selection: $draft.languagePreference) {
                        ForEach(LanguagePreference.allCases) { item in
                            Text(item.label).tag(item)
                        }
                    }
                    Button("保存") {
                        store.saveProfile(draft)
                    }
                }

                Section("我发起的") {
                    if store.myPlans().isEmpty {
                        Text("还没有")
                    } else {
                        ForEach(store.myPlans()) { plan in
                            MealPlanCard(plan: plan)
                        }
                    }
                }

                Section("我申请的") {
                    if store.requestedPlans().isEmpty {
                        Text("还没有")
                    } else {
                        ForEach(store.requestedPlans()) { plan in
                            MealPlanCard(plan: plan)
                        }
                    }
                }
            }
            .navigationTitle("我的")
            .onAppear {
                draft = store.profile
            }
        }
    }
}

private struct Chip: View {
    let text: String

    var body: some View {
        Text(text)
            .font(.caption.weight(.semibold))
            .padding(.horizontal, 10)
            .padding(.vertical, 6)
            .background(AppTheme.softFill)
            .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

private struct AppTheme {
    static let background = Color(red: 0.96, green: 0.97, blue: 0.95)
    static let softFill = Color(red: 0.88, green: 0.94, blue: 0.92)
}

private struct PrimaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .padding(.vertical, 14)
            .padding(.horizontal, 18)
            .foregroundStyle(.white)
            .background(Color.primary.opacity(configuration.isPressed ? 0.82 : 1))
            .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

private struct SecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .padding(.vertical, 14)
            .padding(.horizontal, 18)
            .foregroundStyle(.primary)
            .background(AppTheme.softFill.opacity(configuration.isPressed ? 0.72 : 1))
            .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

private struct ChoiceButtonStyle: ButtonStyle {
    let isSelected: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(isSelected ? .white : .primary)
            .background(isSelected ? Color.primary : Color.white.opacity(configuration.isPressed ? 0.72 : 0.92))
            .clipShape(RoundedRectangle(cornerRadius: 8))
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .stroke(isSelected ? Color.clear : Color.black.opacity(0.08))
            )
    }
}

private struct CompactButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.semibold))
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(AppTheme.softFill.opacity(configuration.isPressed ? 0.72 : 1))
            .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}
