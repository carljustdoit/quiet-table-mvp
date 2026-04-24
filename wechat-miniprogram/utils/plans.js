const STORAGE_KEY = "quiet-table-mini-v1";

const FORM_OPTIONS = {
  mealTypes: [
    { value: "breakfast", label: "早餐" },
    { value: "lunch", label: "午餐" },
    { value: "dinner", label: "晚餐" }
  ],
  neighborhoods: [
    { value: "Bellevue", label: "Bellevue" },
    { value: "Kirkland", label: "Kirkland" },
    { value: "Redmond", label: "Redmond" },
    { value: "Capitol Hill", label: "Capitol Hill" },
    { value: "Ballard", label: "Ballard" },
    { value: "Fremont", label: "Fremont" },
    { value: "University District", label: "University District" },
    { value: "Green Lake", label: "Green Lake" },
    { value: "Downtown", label: "Downtown" },
    { value: "Beacon Hill", label: "Beacon Hill" },
    { value: "West Seattle", label: "West Seattle" }
  ],
  paces: [
    { value: "quiet", label: "安静陪吃" },
    { value: "easy", label: "轻松陪伴" },
    { value: "talkative", label: "可以聊天" }
  ],
  formats: [
    { value: "one_to_one", label: "一对一" },
    { value: "small_group", label: "小群" }
  ],
  genders: [
    { value: "any", label: "都可以" },
    { value: "women_only", label: "仅限女生" },
    { value: "men_only", label: "仅限男生" },
    { value: "same_gender", label: "同性优先" },
    { value: "ask_first", label: "先问我" }
  ],
  languages: [
    { value: "any", label: "不限" },
    { value: "mandarin", label: "普通话优先" },
    { value: "english", label: "英语优先" },
    { value: "mandarin_english", label: "普通话或英语" }
  ]
};

const QUESTIONS = [
  {
    key: "mealType",
    label: "时间",
    question: "什么时候？",
    options: [
      { value: "breakfast", title: "早餐", note: "早上" },
      { value: "lunch", title: "午餐", note: "中午" },
      { value: "dinner", title: "晚餐", note: "晚点" },
      { value: "any", title: "都可以", note: "" }
    ]
  },
  {
    key: "neighborhood",
    label: "地点",
    question: "在哪儿？",
    options: [
      { value: "any", title: "都行", note: "" },
      { value: "Bellevue", title: "Bellevue", note: "" },
      { value: "Kirkland", title: "Kirkland", note: "" },
      { value: "Redmond", title: "Redmond", note: "" },
      { value: "Capitol Hill", title: "Capitol Hill", note: "" },
      { value: "Ballard", title: "Ballard", note: "" },
      { value: "Fremont", title: "Fremont", note: "" },
      { value: "University District", title: "University District", note: "" },
      { value: "Green Lake", title: "Green Lake", note: "" }
    ]
  },
  {
    key: "format",
    label: "人数",
    question: "几个人比较舒服？",
    options: [
      { value: "one_to_one", title: "一对一", note: "1 对 1" },
      { value: "small_group", title: "小群", note: "2 到 4 人" },
      { value: "any", title: "都可以", note: "" }
    ]
  },
  {
    key: "pace",
    label: "偏好",
    question: "你想要哪种感觉？",
    options: [
      { value: "quiet", title: "安静陪吃", note: "安静" },
      { value: "easy", title: "轻松陪伴", note: "轻松" },
      { value: "talkative", title: "可以聊天", note: "社交" },
      { value: "any", title: "都可以", note: "" }
    ]
  }
];

const seedPlans = [
  {
    id: createId(),
    host: "Mina",
    mealType: "lunch",
    neighborhood: "Bellevue",
    startsAt: offsetStartsAt(20),
    venue: "Crossroads 美食广场",
    pace: "quiet",
    format: "one_to_one",
    joinedBy: [],
    pendingRequests: [],
    spots: 1,
    preferences: {
      gender: "any",
      language: "mandarin_english"
    },
    note: "很快吃个安静午饭"
  },
  {
    id: createId(),
    host: "Jon",
    mealType: "lunch",
    neighborhood: "Redmond",
    startsAt: offsetStartsAt(45),
    venue: "",
    pace: "quiet",
    format: "small_group",
    joinedBy: ["Eli"],
    pendingRequests: ["Maya"],
    spots: 1,
    preferences: {
      gender: "any",
      language: "any"
    },
    note: "一起吃饭吗？"
  },
  {
    id: createId(),
    host: "Asha",
    mealType: "dinner",
    neighborhood: "Kirkland",
    startsAt: offsetStartsAt(140),
    venue: "Kirkland 市中心拉面",
    pace: "easy",
    format: "one_to_one",
    joinedBy: [],
    pendingRequests: [],
    spots: 1,
    preferences: {
      gender: "women_only",
      language: "any"
    },
    note: "晚饭，随便聊两句也行"
  },
  {
    id: createId(),
    host: "Leo",
    mealType: "dinner",
    neighborhood: "Capitol Hill",
    startsAt: offsetStartsAt(185),
    venue: "",
    pace: "talkative",
    format: "small_group",
    joinedBy: ["Nora"],
    pendingRequests: [],
    spots: 2,
    preferences: {
      gender: "any",
      language: "english"
    },
    note: "这桌可以多聊一点"
  },
  {
    id: createId(),
    host: "Sophie",
    mealType: "breakfast",
    neighborhood: "Bellevue",
    startsAt: tomorrowAt(8, 30),
    venue: "湖边咖啡和面包",
    pace: "quiet",
    format: "one_to_one",
    joinedBy: [],
    pendingRequests: [],
    spots: 1,
    preferences: {
      gender: "any",
      language: "any"
    },
    note: "安静吃个早餐"
  }
];

function getInitialAnswers() {
  return {
    mealType: "",
    neighborhood: "",
    format: "",
    pace: ""
  };
}

function getPreviewPlans(plans) {
  return plans.slice(0, 3).map((plan) => ({
    id: plan.id,
    host: plan.host,
    meta: `${mealLabel(plan.mealType)} · ${plan.neighborhood}`,
    timeText: timeUntilLabel(plan.startsAt)
  }));
}

function buildResults(plans, answers, viewerName = "你") {
  const summary = answerSummary(answers);
  const exactMatches = plans.filter((plan) => matchesAnswers(plan, answers)).map((plan) => decoratePlan(plan, viewerName));

  if (exactMatches.length > 0) {
    return {
      resultsKicker: summary,
      resultsTitle: "附近可以一起吃的人",
      exactMatches,
      fallbackMatches: [],
      hasExact: true,
      hasFallback: false
    };
  }

  return {
    resultsKicker: summary,
    resultsTitle: "还没有完全匹配",
    exactMatches: [],
    fallbackMatches: getCloseMatches(plans, answers).map((plan) => decoratePlan(plan, viewerName)),
    hasExact: false,
    hasFallback: true
  };
}

function loadPlans() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY);
    if (!Array.isArray(raw) || raw.length === 0) {
      return seedPlans.map(normalizePlan).sort(comparePlans);
    }
    return raw.map(normalizePlan).sort(comparePlans);
  } catch (error) {
    return seedPlans.map(normalizePlan).sort(comparePlans);
  }
}

function persistPlans(plans) {
  wx.setStorageSync(STORAGE_KEY, plans.map(normalizePlan));
}

function createPlan(input) {
  const format = input.format || "one_to_one";
  const requestedSpots = Math.max(Math.min(Number(input.spots) || 1, 3), 1);
  return normalizePlan({
    id: createId(),
    host: (input.host || "").trim(),
    mealType: input.mealType || defaultMealType(),
    neighborhood: input.neighborhood || "Bellevue",
    startsAt: buildStartsAt(input.time || offsetTime(45), input.mealType || defaultMealType()),
    venue: (input.venue || "").trim(),
    pace: input.pace || "quiet",
    format,
    joinedBy: [],
    pendingRequests: [],
    spots: format === "one_to_one" ? 1 : requestedSpots,
    preferences: {
      gender: input.genderPreference || "any",
      language: input.languagePreference || "any"
    },
    note: (input.note || "").trim()
  });
}

function requestToJoin(plans, planId, requester) {
  return plans.map((plan) => {
    if (plan.id !== planId) return plan;
    if (plan.joinedBy.indexOf(requester) !== -1 || plan.pendingRequests.indexOf(requester) !== -1) return plan;
    return normalizePlan({
      ...plan,
      pendingRequests: plan.pendingRequests.concat(requester)
    });
  });
}

function approveRequest(plans, planId, requester) {
  return plans.map((plan) => {
    if (plan.id !== planId) return plan;
    return normalizePlan({
      ...plan,
      joinedBy: plan.joinedBy.indexOf(requester) === -1 ? plan.joinedBy.concat(requester) : plan.joinedBy,
      pendingRequests: plan.pendingRequests.filter((name) => name !== requester),
      spots: Math.max(plan.spots - 1, 0)
    });
  });
}

function declineRequest(plans, planId, requester) {
  return plans.map((plan) => {
    if (plan.id !== planId) return plan;
    return normalizePlan({
      ...plan,
      pendingRequests: plan.pendingRequests.filter((name) => name !== requester)
    });
  });
}

function decoratePlan(plan, viewerName = "你") {
  const joined = plan.joinedBy.indexOf(viewerName) !== -1;
  const pendingForYou = plan.pendingRequests.indexOf(viewerName) !== -1;
  const preferences = preferenceSummary(plan.preferences);

  return {
    id: plan.id,
    host: plan.host,
    avatarText: (plan.host || "饭").slice(0, 1),
    hostLine: `${mealLabel(plan.mealType)} · ${plan.neighborhood}`,
    timeChip: timeUntilLabel(plan.startsAt),
    title: plan.venue || `${plan.neighborhood}，地点还没定`,
    noteText: plan.note || "安静陪吃",
    tags: [
      mealLabel(plan.mealType),
      paceLabel(plan.pace),
      formatLabel(plan.format),
      startsAtLabel(plan.startsAt)
    ],
    showPreferences: preferences.length > 0,
    preferences,
    showRequests: plan.pendingRequests.length > 0,
    requestRows: plan.pendingRequests.map((name) => ({ name })),
    peopleText: peopleCopy(plan),
    spotText: spotCopy(plan),
    joinLabel: joined ? "你已加入" : pendingForYou ? "已申请" : plan.spots < 1 ? "满了" : "申请加入",
    joinDisabled: joined || pendingForYou || plan.spots < 1
  };
}

function getMineSummary(plans, viewerName) {
  const myPlans = plans
    .filter((plan) => plan.host === viewerName)
    .map((plan) => ({
      id: plan.id,
      title: plan.venue || `${plan.neighborhood}，地点还没定`,
      meta: `${mealLabel(plan.mealType)} · ${plan.neighborhood} · ${startsAtLabel(plan.startsAt)}`,
      status: plan.pendingRequests.length > 0 ? `${plan.pendingRequests.length} 人待确认` : spotCopy(plan)
    }));

  const requestedPlans = plans
    .filter((plan) => plan.pendingRequests.indexOf(viewerName) !== -1 || plan.joinedBy.indexOf(viewerName) !== -1)
    .map((plan) => ({
      id: plan.id,
      title: plan.venue || `${plan.neighborhood}，地点还没定`,
      meta: `${mealLabel(plan.mealType)} · ${plan.neighborhood} · ${startsAtLabel(plan.startsAt)}`,
      status: plan.pendingRequests.indexOf(viewerName) !== -1 ? "等待对方确认" : "你已加入"
    }));

  return {
    myPlans,
    requestedPlans
  };
}

function matchesAnswers(plan, answers) {
  if (answers.mealType && answers.mealType !== "any" && plan.mealType !== answers.mealType) return false;
  if (answers.neighborhood && answers.neighborhood !== "any" && plan.neighborhood !== answers.neighborhood) return false;
  if (answers.format && answers.format !== "any" && plan.format !== answers.format) return false;
  if (answers.pace && answers.pace !== "any" && plan.pace !== answers.pace) return false;
  return true;
}

function getCloseMatches(plans, answers) {
  return plans
    .map((plan) => ({ plan, score: similarityScore(plan, answers) }))
    .sort((left, right) => right.score - left.score || comparePlans(left.plan, right.plan))
    .slice(0, 4)
    .map((entry) => entry.plan);
}

function similarityScore(plan, answers) {
  let score = 0;
  if (!answers.mealType || answers.mealType === "any" || plan.mealType === answers.mealType) score += 4;
  if (!answers.neighborhood || answers.neighborhood === "any" || plan.neighborhood === answers.neighborhood) score += 3;
  if (!answers.format || answers.format === "any" || plan.format === answers.format) score += 2;
  if (!answers.pace || answers.pace === "any" || plan.pace === answers.pace) score += 2;
  return score;
}

function answerSummary(answers) {
  const parts = [];
  if (answers.mealType && answers.mealType !== "any") parts.push(mealLabel(answers.mealType));
  if (answers.neighborhood && answers.neighborhood !== "any") parts.push(answers.neighborhood);
  if (answers.format && answers.format !== "any") parts.push(formatLabel(answers.format));
  if (answers.pace && answers.pace !== "any") parts.push(paceLabel(answers.pace));
  return parts.length ? parts.join(" · ") : "都可以";
}

function peopleCopy(plan) {
  const names = [plan.host].concat(plan.joinedBy);
  if (names.length === 1) return `目前只有 ${plan.host}`;
  if (names.length === 2) return `${names[0]} 和 ${names[1]} 已加入`;
  return `${names.slice(0, -1).join("、")}，还有 ${names[names.length - 1]} 已加入`;
}

function spotCopy(plan) {
  if (plan.pendingRequests.length > 0) return `${plan.pendingRequests.length} 人待确认`;
  if (plan.spots < 1) return "已满";
  if (hasSpecificPreferences(plan.preferences)) return `还可加入 ${plan.spots} 人，有一点偏好`;
  return `还可加入 ${plan.spots} 人`;
}

function normalizePlan(plan) {
  const mealType = ["breakfast", "lunch", "dinner"].indexOf(plan.mealType) === -1 ? defaultMealType() : plan.mealType;
  return {
    id: plan.id || createId(),
    host: plan.host || "发起人",
    mealType,
    neighborhood: plan.neighborhood || "Bellevue",
    startsAt: normalizeStartsAt(plan.startsAt, plan.time, mealType),
    venue: plan.venue || "",
    pace: ["quiet", "easy", "talkative"].indexOf(plan.pace) === -1 ? "quiet" : plan.pace,
    format: ["one_to_one", "small_group"].indexOf(plan.format) === -1 ? "one_to_one" : plan.format,
    joinedBy: Array.isArray(plan.joinedBy) ? plan.joinedBy.filter(Boolean) : [],
    pendingRequests: Array.isArray(plan.pendingRequests) ? plan.pendingRequests.filter(Boolean) : [],
    spots: Math.max(Number(plan.spots) || 1, 0),
    preferences: normalizePreferences(plan.preferences),
    note: plan.note || ""
  };
}

function normalizePreferences(preferences) {
  const safe = preferences || {};
  return {
    gender: FORM_OPTIONS.genders.some((item) => item.value === safe.gender) ? safe.gender : "any",
    language: FORM_OPTIONS.languages.some((item) => item.value === safe.language) ? safe.language : "any"
  };
}

function preferenceSummary(preferences) {
  const items = [];
  if (preferences.gender !== "any") items.push(genderPreferenceLabel(preferences.gender));
  if (preferences.language !== "any") items.push(languagePreferenceLabel(preferences.language));
  return items;
}

function hasSpecificPreferences(preferences) {
  return preferenceSummary(preferences).length > 0;
}

function timeUntilLabel(startsAt) {
  const now = new Date();
  const planTime = new Date(startsAt);
  const diffMinutes = Math.round((planTime.getTime() - now.getTime()) / 60000);

  if (diffMinutes <= 5) return startsAtLabel(startsAt);
  if (diffMinutes < 60) return `${diffMinutes} 分钟后`;

  const hoursAway = Math.floor(diffMinutes / 60);
  const minsAway = diffMinutes % 60;

  if (isSameDay(planTime, now) && diffMinutes < 360) {
    return minsAway === 0 ? `${hoursAway} 小时后` : `${hoursAway} 小时 ${minsAway} 分后`;
  }

  return startsAtLabel(startsAt);
}

function startsAtLabel(startsAt) {
  const date = new Date(startsAt);
  const now = new Date();
  if (isSameDay(date, now)) return `今天 · ${formatClock(date)}`;
  if (isTomorrow(date, now)) return `明天 · ${formatClock(date)}`;
  return `${weekdayLabel(date)} · ${formatClock(date)}`;
}

function normalizeStartsAt(startsAt, legacyTime, mealType) {
  if (startsAt) {
    const parsed = new Date(startsAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return buildStartsAt(String(legacyTime || offsetTime(45)), mealType);
}

function buildStartsAt(time, mealType) {
  const chunks = String(time || offsetTime(45)).split(":").map(Number);
  const hours = Number.isFinite(chunks[0]) ? chunks[0] : defaultMealHour(mealType);
  const minutes = Number.isFinite(chunks[1]) ? chunks[1] : 0;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  if (date.getTime() < Date.now() - 5 * 60 * 1000) {
    date.setDate(date.getDate() + 1);
  }
  return date.toISOString();
}

function comparePlans(left, right) {
  return new Date(left.startsAt).getTime() - new Date(right.startsAt).getTime();
}

function mealLabel(value) {
  if (value === "breakfast") return "早餐";
  if (value === "lunch") return "午餐";
  return "晚餐";
}

function paceLabel(value) {
  if (value === "talkative") return "可以聊天";
  if (value === "easy") return "轻松陪伴";
  return "安静陪吃";
}

function formatLabel(value) {
  return value === "small_group" ? "小群" : "一对一";
}

function genderPreferenceLabel(value) {
  if (value === "women_only") return "仅限女生";
  if (value === "men_only") return "仅限男生";
  if (value === "same_gender") return "同性优先";
  return "先问我";
}

function languagePreferenceLabel(value) {
  if (value === "mandarin") return "普通话优先";
  if (value === "english") return "英语优先";
  return "普通话或英语";
}

function weekdayLabel(date) {
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return weekdays[date.getDay()];
}

function formatClock(value) {
  const date = value instanceof Date ? value : new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultMealType() {
  const hour = new Date().getHours();
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  return "dinner";
}

function offsetStartsAt(offsetMinutes) {
  const date = new Date();
  date.setMinutes(date.getMinutes() + offsetMinutes, 0, 0);
  return date.toISOString();
}

function offsetTime(offsetMinutes) {
  const date = new Date();
  date.setMinutes(date.getMinutes() + offsetMinutes, 0, 0);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function tomorrowAt(hours, minutes) {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function defaultMealHour(mealType) {
  if (mealType === "breakfast") return 8;
  if (mealType === "lunch") return 12;
  return 18;
}

function isSameDay(left, right) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function isTomorrow(left, right) {
  const tomorrow = new Date(right);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(left, tomorrow);
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function createId() {
  return `plan-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

module.exports = {
  FORM_OPTIONS,
  QUESTIONS,
  buildResults,
  createPlan,
  defaultMealType,
  getInitialAnswers,
  getMineSummary,
  getPreviewPlans,
  loadPlans,
  offsetTime,
  persistPlans,
  requestToJoin,
  approveRequest,
  declineRequest
};
