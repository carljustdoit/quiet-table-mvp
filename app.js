const STORAGE_KEYS = {
  plans: "quiet-table-plans-v10",
};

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
      language: "mandarin_english",
    },
    note: "很快吃个安静午饭",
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
      language: "any",
    },
    note: "一起吃饭吗？",
  },
  {
    id: createId(),
    host: "Asha",
    mealType: "dinner",
    neighborhood: "Kirkland",
    startsAt: offsetStartsAt(140),
    venue: "柯克兰市中心拉面",
    pace: "easy",
    format: "one_to_one",
    joinedBy: [],
    pendingRequests: [],
    spots: 1,
    preferences: {
      gender: "women_only",
      language: "any",
    },
    note: "晚饭，随便聊两句也行",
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
      language: "english",
    },
    note: "这桌可以多聊一点",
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
      language: "any",
    },
    note: "安静吃个早餐",
  },
];

const flowSteps = [
  {
    key: "mealType",
    label: "时间",
    question: "什么时候？",
    options: [
      { value: "breakfast", title: "早餐", note: "早上" },
      { value: "lunch", title: "午餐", note: "中午" },
      { value: "dinner", title: "晚餐", note: "晚点" },
      { value: "any", title: "都可以", note: "" },
    ],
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
      { value: "Green Lake", title: "Green Lake", note: "" },
    ],
  },
  {
    key: "format",
    label: "人数",
    question: "几个人比较舒服？",
    options: [
      { value: "one_to_one", title: "一对一", note: "1 对 1" },
      { value: "small_group", title: "小群", note: "2 到 4 人" },
      { value: "any", title: "都可以", note: "" },
    ],
  },
  {
    key: "pace",
    label: "偏好",
    question: "你想要哪种感觉？",
    options: [
      { value: "quiet", title: "安静陪吃", note: "安静" },
      { value: "easy", title: "轻松陪伴", note: "轻松" },
      { value: "talkative", title: "可以聊天", note: "社交" },
      { value: "any", title: "都可以", note: "" },
    ],
  },
];

const state = {
  stepIndex: 0,
  answers: {
    mealType: null,
    neighborhood: null,
    format: null,
    pace: null,
  },
};

const introScreen = document.querySelector("#intro-screen");
const resultsScreen = document.querySelector("#results-screen");
const previewList = document.querySelector("#preview-list");
const openCount = document.querySelector("#open-count");
const questionSheet = document.querySelector("#question-sheet");
const optionGrid = document.querySelector("#option-grid");
const sheetStep = document.querySelector("#sheet-step");
const sheetLabel = document.querySelector("#sheet-label");
const sheetQuestion = document.querySelector("#sheet-question");
const progressBarFill = document.querySelector("#progress-bar-fill");
const nextStepButton = document.querySelector("#next-step");
const backStepButton = document.querySelector("#back-step");
const exactList = document.querySelector("#exact-list");
const fallbackList = document.querySelector("#fallback-list");
const exactBlock = document.querySelector("#exact-block");
const fallbackBlock = document.querySelector("#fallback-block");
const resultsKicker = document.querySelector("#results-kicker");
const resultsTitle = document.querySelector("#results-title");
const emptyActionButton = document.querySelector("#create-from-empty");
const createDialog = document.querySelector("#create-dialog");
const createForm = document.querySelector("#create-form");
const cardTemplate = document.querySelector("#plan-card-template");

let plans = loadPlans();

renderIntro();

document.querySelector("#start-flow").addEventListener("click", startFlow);
document.querySelector("#restart-flow").addEventListener("click", showIntro);
document.querySelector("#open-create-top").addEventListener("click", openCreateDialog);
document.querySelector("#open-create-inline").addEventListener("click", openCreateDialog);
document.querySelector("#create-from-empty").addEventListener("click", openCreateDialog);
document.querySelector("#cancel-create").addEventListener("click", closeCreateDialog);
document.querySelector("#close-dialog").addEventListener("click", closeCreateDialog);
document.querySelector("#close-flow").addEventListener("click", closeFlow);
document.querySelector("#close-flow-top").addEventListener("click", closeFlow);

backStepButton.addEventListener("click", previousStep);
nextStepButton.addEventListener("click", nextStep);

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(createForm);
  const format = String(formData.get("format") || "one_to_one");
  const seatCount = Number(formData.get("spots") || 1);

  const newPlan = normalizePlan({
    id: createId(),
    host: String(formData.get("host") || "").trim(),
    mealType: String(formData.get("mealType") || defaultMealType()),
    neighborhood: String(formData.get("neighborhood") || "Bellevue"),
    startsAt: buildStartsAt(String(formData.get("time") || offsetTime(45))),
    venue: String(formData.get("venue") || "").trim(),
    pace: String(formData.get("pace") || "quiet"),
    format,
    joinedBy: [],
    pendingRequests: [],
    spots: format === "one_to_one" ? 1 : Math.max(Math.min(seatCount, 3), 1),
    preferences: {
      gender: String(formData.get("genderPreference") || "any"),
      language: String(formData.get("languagePreference") || "any"),
    },
    note: String(formData.get("note") || "").trim(),
  });

  plans = [newPlan, ...plans].sort(comparePlans);
  persistPlans();
  closeCreateDialog();
  renderIntro();

  if (!resultsScreen.classList.contains("hidden")) {
    renderResults();
  }
});

function renderIntro() {
  openCount.textContent = String(plans.length);
  previewList.innerHTML = "";

  plans.slice(0, 3).forEach((plan) => {
    const item = document.createElement("article");
    item.className = "preview-card";
    item.innerHTML = `
      <div class="preview-meta">
        <strong>${plan.host}</strong>
        <span>${mealLabel(plan.mealType)} · ${neighborhoodLabel(plan.neighborhood)}</span>
      </div>
      <div class="preview-time">${timeUntilLabel(plan.startsAt)}</div>
    `;
    previewList.append(item);
  });
}

function startFlow() {
  state.stepIndex = 0;
  state.answers = {
    mealType: null,
    neighborhood: null,
    format: null,
    pace: null,
  };
  questionSheet.classList.remove("hidden");
  renderStep();
}

function closeFlow() {
  questionSheet.classList.add("hidden");
}

function renderStep() {
  const step = flowSteps[state.stepIndex];
  const answer = state.answers[step.key];

  sheetStep.textContent = `${state.stepIndex + 1} / ${flowSteps.length}`;
  sheetLabel.textContent = step.label;
  sheetQuestion.textContent = step.question;
  progressBarFill.style.width = `${((state.stepIndex + 1) / flowSteps.length) * 100}%`;
  backStepButton.disabled = state.stepIndex === 0;
  nextStepButton.textContent = state.stepIndex === flowSteps.length - 1 ? "看看有哪些人" : "下一步";
  nextStepButton.disabled = !answer;

  optionGrid.innerHTML = "";
  step.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `option-card${answer === option.value ? " active" : ""}`;
    button.innerHTML = `
      <strong>${option.title}</strong>
      ${option.note ? `<span>${option.note}</span>` : ""}
    `;
    button.addEventListener("click", () => {
      state.answers[step.key] = option.value;
      renderStep();
    });
    optionGrid.append(button);
  });
}

function previousStep() {
  if (state.stepIndex === 0) return;
  state.stepIndex -= 1;
  renderStep();
}

function nextStep() {
  const step = flowSteps[state.stepIndex];
  if (!state.answers[step.key]) return;

  if (state.stepIndex === flowSteps.length - 1) {
    questionSheet.classList.add("hidden");
    showResults();
    return;
  }

  state.stepIndex += 1;
  renderStep();
}

function showIntro() {
  resultsScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
}

function showResults() {
  introScreen.classList.add("hidden");
  resultsScreen.classList.remove("hidden");
  renderResults();
}

function renderResults() {
  const exactMatches = plans.filter(matchesAnswers);
  exactList.innerHTML = "";
  fallbackList.innerHTML = "";

  resultsKicker.textContent = answerSummary();

  if (exactMatches.length > 0) {
    resultsTitle.textContent = "附近可以一起吃的人";
    exactBlock.classList.remove("hidden");
    fallbackBlock.classList.add("hidden");
    exactMatches.forEach((plan) => exactList.append(renderCard(plan)));
    return;
  }

  const closeMatches = getCloseMatches();
  resultsTitle.textContent = "还没有完全匹配";
  exactBlock.classList.add("hidden");
  fallbackBlock.classList.remove("hidden");
  closeMatches.forEach((plan) => fallbackList.append(renderCard(plan)));
}

function renderCard(plan) {
  const fragment = cardTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".person-card");
  const viewerName = "你";
  const joined = plan.joinedBy.includes(viewerName);
  const pendingForYou = plan.pendingRequests.includes(viewerName);

  fragment.querySelector(".host-avatar").textContent = initials(plan.host);
  fragment.querySelector(".host-name").textContent = plan.host;
  fragment.querySelector(".host-line").textContent = `${mealLabel(plan.mealType)} · ${neighborhoodLabel(plan.neighborhood)}`;
  fragment.querySelector(".time-chip").textContent = timeUntilLabel(plan.startsAt);
  fragment.querySelector(".card-title").textContent = plan.venue || `${neighborhoodLabel(plan.neighborhood)}，地点还没定`;
  fragment.querySelector(".card-note").textContent = plan.note || "安静陪吃";
  fragment.querySelector(".people-copy").textContent = peopleCopy(plan);
  fragment.querySelector(".spot-copy").textContent = spotCopy(plan);

  const tags = fragment.querySelector(".card-tags");
  [mealLabel(plan.mealType), paceLabel(plan.pace), formatLabel(plan.format), startsAtLabel(plan.startsAt)].forEach((item) => {
    const tag = document.createElement("span");
    tag.textContent = item;
    tags.append(tag);
  });

  const preferences = preferenceSummary(plan.preferences);
  const prefRow = fragment.querySelector(".pref-row");
  const prefChips = fragment.querySelector(".pref-chips");
  if (preferences.length > 0) {
    prefRow.classList.remove("hidden");
    preferences.forEach((item) => {
      const chip = document.createElement("span");
      chip.textContent = item;
      prefChips.append(chip);
    });
  }

  const requestRow = fragment.querySelector(".request-row");
  const requestList = fragment.querySelector(".request-list");
  if (plan.pendingRequests.length > 0) {
    requestRow.classList.remove("hidden");
    plan.pendingRequests.forEach((requester) => {
      const row = document.createElement("div");
      row.className = "request-item";

      const name = document.createElement("p");
      name.className = "request-name";
      name.textContent = requester;

      const actions = document.createElement("div");
      actions.className = "request-actions";

      const approve = document.createElement("button");
      approve.className = "mini-button mini-approve";
      approve.type = "button";
      approve.textContent = "同意";
      approve.addEventListener("click", () => approveRequest(plan.id, requester));

      const decline = document.createElement("button");
      decline.className = "mini-button mini-decline";
      decline.type = "button";
      decline.textContent = "先不了";
      decline.addEventListener("click", () => declineRequest(plan.id, requester));

      actions.append(approve, decline);
      row.append(name, actions);
      requestList.append(row);
    });
  }

  const joinButton = fragment.querySelector(".join-button");
  joinButton.textContent = joined ? "你已加入" : pendingForYou ? "已申请" : plan.spots < 1 ? "满了" : "申请加入";
  joinButton.disabled = joined || pendingForYou || plan.spots < 1;
  joinButton.addEventListener("click", () => requestToJoin(plan.id, viewerName));

  if (joined || pendingForYou) {
    card.classList.add("active-card");
  }

  return fragment;
}

function matchesAnswers(plan) {
  if (state.answers.mealType !== "any" && plan.mealType !== state.answers.mealType) return false;
  if (state.answers.neighborhood !== "any" && plan.neighborhood !== state.answers.neighborhood) return false;
  if (state.answers.format !== "any" && plan.format !== state.answers.format) return false;
  if (state.answers.pace !== "any" && plan.pace !== state.answers.pace) return false;
  return true;
}

function getCloseMatches() {
  return [...plans]
    .map((plan) => ({ plan, score: similarityScore(plan) }))
    .sort((left, right) => right.score - left.score || comparePlans(left.plan, right.plan))
    .slice(0, 4)
    .map((item) => item.plan);
}

function similarityScore(plan) {
  let score = 0;
  if (state.answers.mealType === "any" || plan.mealType === state.answers.mealType) score += 4;
  if (state.answers.neighborhood === "any" || plan.neighborhood === state.answers.neighborhood) score += 3;
  if (state.answers.format === "any" || plan.format === state.answers.format) score += 2;
  if (state.answers.pace === "any" || plan.pace === state.answers.pace) score += 2;
  return score;
}

function requestToJoin(planId, requester) {
  plans = plans.map((plan) => {
    if (plan.id !== planId) return plan;
    if (plan.joinedBy.includes(requester) || plan.pendingRequests.includes(requester)) return plan;
    return {
      ...plan,
      pendingRequests: [...plan.pendingRequests, requester],
    };
  });
  persistPlans();
  renderResults();
}

function approveRequest(planId, requester) {
  plans = plans.map((plan) => {
    if (plan.id !== planId) return plan;
    return {
      ...plan,
      joinedBy: plan.joinedBy.includes(requester) ? plan.joinedBy : [...plan.joinedBy, requester],
      pendingRequests: plan.pendingRequests.filter((name) => name !== requester),
      spots: Math.max(plan.spots - 1, 0),
    };
  });
  persistPlans();
  renderResults();
}

function declineRequest(planId, requester) {
  plans = plans.map((plan) => {
    if (plan.id !== planId) return plan;
    return {
      ...plan,
      pendingRequests: plan.pendingRequests.filter((name) => name !== requester),
    };
  });
  persistPlans();
  renderResults();
}

function answerSummary() {
  const parts = [];
  if (state.answers.mealType && state.answers.mealType !== "any") parts.push(mealLabel(state.answers.mealType));
  if (state.answers.neighborhood && state.answers.neighborhood !== "any") parts.push(neighborhoodLabel(state.answers.neighborhood));
  if (state.answers.format && state.answers.format !== "any") parts.push(formatLabel(state.answers.format));
  if (state.answers.pace && state.answers.pace !== "any") parts.push(paceLabel(state.answers.pace));
  return parts.length > 0 ? parts.join(" · ") : "都可以";
}

function peopleCopy(plan) {
  const names = [plan.host, ...plan.joinedBy];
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

function loadPlans() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.plans);
    if (!raw) return seedPlans.map(normalizePlan).sort(comparePlans);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedPlans.map(normalizePlan).sort(comparePlans);
    return parsed.map(normalizePlan).sort(comparePlans);
  } catch {
    return seedPlans.map(normalizePlan).sort(comparePlans);
  }
}

function persistPlans() {
  localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans));
}

function comparePlans(left, right) {
  return new Date(left.startsAt).getTime() - new Date(right.startsAt).getTime();
}

function openCreateDialog() {
  hydrateCreateForm();
  if (typeof createDialog.showModal === "function") {
    createDialog.showModal();
    return;
  }
  createDialog.setAttribute("open", "open");
}

function closeCreateDialog() {
  if (typeof createDialog.close === "function") {
    createDialog.close();
    return;
  }
  createDialog.removeAttribute("open");
}

function hydrateCreateForm() {
  createForm.reset();
  createForm.elements.mealType.value = defaultMealType();
  createForm.elements.time.value = offsetTime(45);
  createForm.elements.pace.value = "quiet";
  createForm.elements.format.value = "one_to_one";
  createForm.elements.spots.value = "1";
}

function normalizePlan(plan) {
  const mealType = ["breakfast", "lunch", "dinner"].includes(plan.mealType) ? plan.mealType : defaultMealType();
  return {
    id: plan.id || createId(),
    host: plan.host || "发起人",
    mealType,
    neighborhood: plan.neighborhood || "Bellevue",
    startsAt: normalizeStartsAt(plan.startsAt, plan.time, mealType),
    venue: plan.venue || "",
    pace: ["quiet", "easy", "talkative"].includes(plan.pace) ? plan.pace : "quiet",
    format: ["one_to_one", "small_group"].includes(plan.format) ? plan.format : "one_to_one",
    joinedBy: Array.isArray(plan.joinedBy) ? plan.joinedBy.filter(Boolean) : [],
    pendingRequests: Array.isArray(plan.pendingRequests) ? plan.pendingRequests.filter(Boolean) : [],
    spots: Math.max(Number(plan.spots) || 1, 0),
    preferences: normalizePreferences(plan.preferences),
    note: plan.note || "",
  };
}

function normalizePreferences(preferences) {
  const safe = preferences || {};
  return {
    gender: ["any", "women_only", "men_only", "same_gender", "ask_first"].includes(safe.gender) ? safe.gender : "any",
    language: ["any", "mandarin", "english", "mandarin_english"].includes(safe.language) ? safe.language : "any",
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
  if (isSameDay(date, now)) {
    return `今天 · ${formatClock(date)}`;
  }
  if (isTomorrow(date, now)) {
    return `明天 · ${formatClock(date)}`;
  }
  return `${new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date)} · ${formatClock(date)}`;
}

function normalizeStartsAt(startsAt, legacyTime, mealType) {
  if (startsAt) {
    const parsed = new Date(startsAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return buildStartsAt(String(legacyTime || offsetTime(45)), mealType);
}

function buildStartsAt(time, mealType) {
  const [rawHours, rawMinutes] = String(time || offsetTime(45)).split(":").map(Number);
  const hours = Number.isFinite(rawHours) ? rawHours : defaultMealHour(mealType);
  const minutes = Number.isFinite(rawMinutes) ? rawMinutes : 0;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  if (date.getTime() < Date.now() - 5 * 60 * 1000) {
    date.setDate(date.getDate() + 1);
  }
  return date.toISOString();
}

function defaultMealHour(mealType) {
  if (mealType === "breakfast") return 8;
  if (mealType === "lunch") return 12;
  return 18;
}

function offsetStartsAt(offsetMinutes) {
  const date = new Date();
  date.setMinutes(date.getMinutes() + offsetMinutes, 0, 0);
  return date.toISOString();
}

function tomorrowAt(hours, minutes) {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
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

function neighborhoodLabel(value) {
  return value;
}

function formatClock(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function defaultMealType() {
  const hour = new Date().getHours();
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  return "dinner";
}

function offsetTime(offsetMinutes) {
  const date = new Date();
  date.setMinutes(date.getMinutes() + offsetMinutes, 0, 0);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `plan-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
