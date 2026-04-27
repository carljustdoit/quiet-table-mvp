import Combine
import Foundation

final class MealStore: ObservableObject {
    @Published private(set) var plans: [MealPlan] = []
    @Published var profile: Profile = Profile()

    private let plansKey = "quiet-table-ios-plans-v1"
    private let profileKey = "quiet-table-ios-profile-v1"

    init() {
        load()
    }

    func load() {
        profile = decode(Profile.self, forKey: profileKey) ?? Profile()
        plans = (decode([MealPlan].self, forKey: plansKey) ?? Self.seedPlans()).sorted(by: { $0.startsAt < $1.startsAt })
    }

    func saveProfile(_ profile: Profile) {
        self.profile = profile
        encode(profile, forKey: profileKey)
    }

    func previewPlans() -> [MealPlan] {
        Array(plans.prefix(3))
    }

    func buildResults(for answers: SearchAnswers) -> ResultSet {
        let exact = plans.filter { matches($0, answers: answers) }
        let nearby = plans.filter { plan in
            !exact.contains(plan) && softMatches(plan, answers: answers)
        }

        if exact.isEmpty {
            return ResultSet(
                title: "还没有完全匹配",
                subtitle: "可以看看附近，或者直接发起一个",
                exact: [],
                nearby: nearby.isEmpty ? plans : nearby
            )
        }

        return ResultSet(
            title: "附近可以一起吃的人",
            subtitle: answerSummary(answers),
            exact: exact,
            nearby: nearby
        )
    }

    func requestJoin(_ plan: MealPlan) {
        update(planID: plan.id) { item in
            guard !item.isFull else { return }
            guard !item.joinedBy.contains(profile.displayName) else { return }
            guard !item.pendingRequests.contains(profile.displayName) else { return }
            item.pendingRequests.append(profile.displayName)
        }
    }

    func approve(_ requester: String, for plan: MealPlan) {
        update(planID: plan.id) { item in
            item.pendingRequests.removeAll { $0 == requester }
            guard !item.isFull else { return }
            if !item.joinedBy.contains(requester) {
                item.joinedBy.append(requester)
            }
        }
    }

    func decline(_ requester: String, for plan: MealPlan) {
        update(planID: plan.id) { item in
            item.pendingRequests.removeAll { $0 == requester }
        }
    }

    func createPlan(
        mealType: MealType,
        neighborhood: Neighborhood,
        startsAt: Date,
        venue: String,
        pace: MealPace,
        format: MealFormat,
        spots: Int,
        gender: GenderPreference,
        language: LanguagePreference,
        note: String
    ) {
        let plan = MealPlan(
            id: UUID(),
            host: profile.displayName,
            mealType: mealType == .any ? defaultMealType() : mealType,
            neighborhood: neighborhood == .any ? profile.homeNeighborhood : neighborhood,
            startsAt: startsAt,
            venue: venue.trimmingCharacters(in: .whitespacesAndNewlines),
            pace: pace == .any ? .quiet : pace,
            format: format == .any ? .oneToOne : format,
            joinedBy: [],
            pendingRequests: [],
            spots: min(max(spots, 1), 3),
            preferences: HostPreferences(gender: gender, language: language),
            note: note.trimmingCharacters(in: .whitespacesAndNewlines)
        )

        plans.append(plan)
        plans.sort { $0.startsAt < $1.startsAt }
        persistPlans()
    }

    func myPlans() -> [MealPlan] {
        plans.filter { $0.host == profile.displayName }
    }

    func requestedPlans() -> [MealPlan] {
        plans.filter { $0.pendingRequests.contains(profile.displayName) || $0.joinedBy.contains(profile.displayName) }
    }

    private func update(planID: UUID, mutate: (inout MealPlan) -> Void) {
        guard let index = plans.firstIndex(where: { $0.id == planID }) else { return }
        mutate(&plans[index])
        plans.sort { $0.startsAt < $1.startsAt }
        persistPlans()
    }

    private func matches(_ plan: MealPlan, answers: SearchAnswers) -> Bool {
        (answers.mealType == .any || answers.mealType == plan.mealType) &&
            (answers.neighborhood == .any || answers.neighborhood == plan.neighborhood) &&
            (answers.format == .any || answers.format == plan.format) &&
            (answers.pace == .any || answers.pace == plan.pace)
    }

    private func softMatches(_ plan: MealPlan, answers: SearchAnswers) -> Bool {
        (answers.mealType == .any || answers.mealType == plan.mealType) ||
            (answers.neighborhood == .any || answers.neighborhood == plan.neighborhood) ||
            (answers.format == .any || answers.format == plan.format) ||
            (answers.pace == .any || answers.pace == plan.pace)
    }

    private func answerSummary(_ answers: SearchAnswers) -> String {
        [answers.mealType.label, answers.neighborhood.label, answers.format.label, answers.pace.label]
            .filter { $0 != "都可以" && $0 != "都行" }
            .joined(separator: " · ")
    }

    private func persistPlans() {
        encode(plans, forKey: plansKey)
    }

    private func decode<T: Decodable>(_ type: T.Type, forKey key: String) -> T? {
        guard let data = UserDefaults.standard.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(type, from: data)
    }

    private func encode<T: Encodable>(_ value: T, forKey key: String) {
        guard let data = try? JSONEncoder().encode(value) else { return }
        UserDefaults.standard.set(data, forKey: key)
    }

    private func defaultMealType() -> MealType {
        let hour = Calendar.current.component(.hour, from: Date())
        if hour < 10 { return .breakfast }
        if hour < 16 { return .lunch }
        return .dinner
    }

    private static func seedPlans() -> [MealPlan] {
        [
            MealPlan(
                id: UUID(),
                host: "Mina",
                mealType: .lunch,
                neighborhood: .bellevue,
                startsAt: minutesFromNow(20),
                venue: "Crossroads 美食广场",
                pace: .quiet,
                format: .oneToOne,
                joinedBy: [],
                pendingRequests: [],
                spots: 1,
                preferences: HostPreferences(gender: .any, language: .mandarinEnglish),
                note: "安静午饭"
            ),
            MealPlan(
                id: UUID(),
                host: "Jon",
                mealType: .lunch,
                neighborhood: .redmond,
                startsAt: minutesFromNow(45),
                venue: "",
                pace: .quiet,
                format: .smallGroup,
                joinedBy: ["Eli"],
                pendingRequests: ["Maya"],
                spots: 2,
                preferences: HostPreferences(gender: .any, language: .any),
                note: "一起吃饭吗？"
            ),
            MealPlan(
                id: UUID(),
                host: "Asha",
                mealType: .dinner,
                neighborhood: .kirkland,
                startsAt: minutesFromNow(140),
                venue: "Kirkland 市中心拉面",
                pace: .easy,
                format: .oneToOne,
                joinedBy: [],
                pendingRequests: [],
                spots: 1,
                preferences: HostPreferences(gender: .womenOnly, language: .any),
                note: "晚饭"
            ),
            MealPlan(
                id: UUID(),
                host: "Leo",
                mealType: .dinner,
                neighborhood: .capitolHill,
                startsAt: minutesFromNow(185),
                venue: "",
                pace: .talkative,
                format: .smallGroup,
                joinedBy: ["Nora"],
                pendingRequests: [],
                spots: 3,
                preferences: HostPreferences(gender: .any, language: .english),
                note: "这桌可以聊"
            )
        ].sorted { $0.startsAt < $1.startsAt }
    }

    private static func minutesFromNow(_ minutes: Int) -> Date {
        Calendar.current.date(byAdding: .minute, value: minutes, to: Date()) ?? Date()
    }
}

extension MealPlan {
    var timeText: String {
        let minutes = Int(startsAt.timeIntervalSince(Date()) / 60)
        if minutes <= 0 { return "现在" }
        if minutes < 60 { return "\(minutes) 分钟后" }
        let hours = minutes / 60
        let remaining = minutes % 60
        return remaining == 0 ? "\(hours) 小时后" : "\(hours) 小时 \(remaining) 分钟后"
    }

    var placeText: String {
        venue.isEmpty ? neighborhood.label : venue
    }

    func statusText(for viewer: String) -> String {
        if host == viewer { return pendingRequests.isEmpty ? "你发起的" : "\(pendingRequests.count) 个申请" }
        if joinedBy.contains(viewer) { return "已加入" }
        if pendingRequests.contains(viewer) { return "等对方确认" }
        if isFull { return "满了" }
        return "申请加入"
    }
}
