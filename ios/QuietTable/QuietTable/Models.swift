import Foundation

enum MealType: String, CaseIterable, Codable, Identifiable {
    case breakfast
    case lunch
    case dinner
    case any

    var id: String { rawValue }

    var label: String {
        switch self {
        case .breakfast: "早餐"
        case .lunch: "午餐"
        case .dinner: "晚餐"
        case .any: "都可以"
        }
    }
}

enum Neighborhood: String, CaseIterable, Codable, Identifiable {
    case any = "Any"
    case bellevue = "Bellevue"
    case kirkland = "Kirkland"
    case redmond = "Redmond"
    case capitolHill = "Capitol Hill"
    case ballard = "Ballard"
    case fremont = "Fremont"
    case universityDistrict = "University District"
    case greenLake = "Green Lake"
    case downtown = "Downtown"

    var id: String { rawValue }
    var label: String { self == .any ? "都行" : rawValue }
}

enum MealPace: String, CaseIterable, Codable, Identifiable {
    case quiet
    case easy
    case talkative
    case any

    var id: String { rawValue }

    var label: String {
        switch self {
        case .quiet: "安静陪吃"
        case .easy: "轻松陪伴"
        case .talkative: "可以聊天"
        case .any: "都可以"
        }
    }
}

enum MealFormat: String, CaseIterable, Codable, Identifiable {
    case oneToOne
    case smallGroup
    case any

    var id: String { rawValue }

    var label: String {
        switch self {
        case .oneToOne: "一对一"
        case .smallGroup: "小群"
        case .any: "都可以"
        }
    }
}

enum GenderPreference: String, CaseIterable, Codable, Identifiable {
    case any
    case womenOnly
    case menOnly
    case sameGender
    case askFirst

    var id: String { rawValue }

    var label: String {
        switch self {
        case .any: "都可以"
        case .womenOnly: "仅限女生"
        case .menOnly: "仅限男生"
        case .sameGender: "同性优先"
        case .askFirst: "先问我"
        }
    }
}

enum LanguagePreference: String, CaseIterable, Codable, Identifiable {
    case any
    case mandarin
    case english
    case mandarinEnglish

    var id: String { rawValue }

    var label: String {
        switch self {
        case .any: "不限"
        case .mandarin: "普通话优先"
        case .english: "英语优先"
        case .mandarinEnglish: "普通话或英语"
        }
    }
}

struct HostPreferences: Codable, Hashable {
    var gender: GenderPreference
    var language: LanguagePreference
}

struct MealPlan: Identifiable, Codable, Hashable {
    var id: UUID
    var host: String
    var mealType: MealType
    var neighborhood: Neighborhood
    var startsAt: Date
    var venue: String
    var pace: MealPace
    var format: MealFormat
    var joinedBy: [String]
    var pendingRequests: [String]
    var spots: Int
    var preferences: HostPreferences
    var note: String

    var openSpots: Int {
        max(spots - joinedBy.count, 0)
    }

    var isFull: Bool {
        openSpots == 0
    }
}

struct SearchAnswers: Codable, Equatable {
    var mealType: MealType = .any
    var neighborhood: Neighborhood = .any
    var format: MealFormat = .any
    var pace: MealPace = .any
}

struct Profile: Codable, Equatable {
    var displayName: String = "小林"
    var homeNeighborhood: Neighborhood = .bellevue
    var languagePreference: LanguagePreference = .mandarinEnglish
}

struct ResultSet {
    var title: String
    var subtitle: String
    var exact: [MealPlan]
    var nearby: [MealPlan]

    var hasExact: Bool {
        !exact.isEmpty
    }
}
