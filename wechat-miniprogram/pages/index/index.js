const plansApi = require("../../utils/plans");
const profileApi = require("../../utils/profile");

function makeStepState(stepIndex, answers) {
  const currentQuestion = plansApi.QUESTIONS[stepIndex];
  const currentValue = answers[currentQuestion.key];
  return {
    stepIndex,
    currentQuestion,
    currentAnswer: currentValue || "",
    canAdvance: Boolean(currentValue),
    isFirstStep: stepIndex === 0,
    isLastStep: stepIndex === plansApi.QUESTIONS.length - 1
  };
}

Page({
  data: {
    view: "intro",
    plans: [],
    profile: profileApi.DEFAULT_PROFILE,
    openCount: 0,
    previewPlans: [],
    showQuestionSheet: false,
    questionsLength: plansApi.QUESTIONS.length,
    answers: plansApi.getInitialAnswers(),
    stepIndex: 0,
    currentQuestion: plansApi.QUESTIONS[0],
    currentAnswer: "",
    canAdvance: false,
    isFirstStep: true,
    isLastStep: false,
    resultsKicker: "",
    resultsTitle: "附近可以一起吃的人",
    exactMatches: [],
    fallbackMatches: [],
    hasExact: false,
    hasFallback: false
  },

  onLoad() {
    this.refreshProfile();
    this.refreshPlans();
    this.syncQuestionState(0, plansApi.getInitialAnswers());
  },

  onShow() {
    this.refreshProfile();
    this.refreshPlans();
    if (this.data.view === "results") {
      this.computeResults();
    }
  },

  refreshProfile() {
    this.setData({
      profile: profileApi.loadProfile()
    });
  },

  refreshPlans() {
    const plans = plansApi.loadPlans();
    this.setData({
      plans,
      openCount: plans.length,
      previewPlans: plansApi.getPreviewPlans(plans)
    });
  },

  openQuestionFlow() {
    const answers = plansApi.getInitialAnswers();
    this.setData({
      showQuestionSheet: true,
      answers
    });
    this.syncQuestionState(0, answers);
  },

  closeQuestionFlow() {
    this.setData({
      showQuestionSheet: false
    });
  },

  selectOption(event) {
    const { key, value } = event.currentTarget.dataset;
    const answers = {
      ...this.data.answers,
      [key]: value
    };

    this.setData({ answers });
    this.syncQuestionState(this.data.stepIndex, answers);
  },

  goPrevStep() {
    if (this.data.isFirstStep) return;
    this.syncQuestionState(this.data.stepIndex - 1, this.data.answers);
  },

  goNextStep() {
    if (!this.data.canAdvance) return;

    if (this.data.isLastStep) {
      this.setData({
        showQuestionSheet: false,
        view: "results"
      });
      this.computeResults();
      return;
    }

    this.syncQuestionState(this.data.stepIndex + 1, this.data.answers);
  },

  showIntro() {
    this.setData({
      view: "intro"
    });
  },

  openCreatePage() {
    wx.switchTab({
      url: "/pages/create/create"
    });
  },

  requestJoin(event) {
    const { id } = event.currentTarget.dataset;
    const plans = plansApi.requestToJoin(this.data.plans, id, this.data.profile.displayName);
    plansApi.persistPlans(plans);
    this.setData({ plans });
    this.refreshPlans();
    this.computeResults();
  },

  approveRequest(event) {
    const { id, requester } = event.currentTarget.dataset;
    const plans = plansApi.approveRequest(this.data.plans, id, requester);
    plansApi.persistPlans(plans);
    this.setData({ plans });
    this.refreshPlans();
    this.computeResults();
  },

  declineRequest(event) {
    const { id, requester } = event.currentTarget.dataset;
    const plans = plansApi.declineRequest(this.data.plans, id, requester);
    plansApi.persistPlans(plans);
    this.setData({ plans });
    this.refreshPlans();
    this.computeResults();
  },

  computeResults() {
    const result = plansApi.buildResults(this.data.plans, this.data.answers, this.data.profile.displayName);
    this.setData(result);
  },

  syncQuestionState(stepIndex, answers) {
    this.setData(makeStepState(stepIndex, answers));
  }
});
