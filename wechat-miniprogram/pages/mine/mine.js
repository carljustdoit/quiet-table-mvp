const plansApi = require("../../utils/plans");
const profileApi = require("../../utils/profile");
const authApi = require("../../utils/auth");
const { RUNTIME_CONFIG } = require("../../utils/runtime");

Page({
  data: {
    neighborhoods: plansApi.FORM_OPTIONS.neighborhoods,
    languages: plansApi.FORM_OPTIONS.languages,
    form: {
      displayName: "",
      homeNeighborhoodIndex: 0,
      languageIndex: 0
    },
    avatarUrl: "",
    wechatNicknameReady: false,
    authState: authApi.DEFAULT_AUTH_STATE,
    cloudEnabled: RUNTIME_CONFIG.cloud.enabled,
    cloudEnvId: RUNTIME_CONFIG.cloud.envId,
    myPlans: [],
    requestedPlans: []
  },

  onLoad() {
    this.refreshPage();
  },

  onShow() {
    this.refreshPage();
  },

  refreshPage() {
    const profile = profileApi.loadProfile();
    const plans = plansApi.loadPlans();
    const summary = plansApi.getMineSummary(plans, profile.displayName);
    const authState = authApi.loadAuthState();

    this.setData({
      form: {
        displayName: profile.displayName,
        homeNeighborhoodIndex: this.findOptionIndex(this.data.neighborhoods, profile.homeNeighborhood),
        languageIndex: this.findOptionIndex(this.data.languages, profile.languagePreference)
      },
      avatarUrl: profile.avatarUrl,
      wechatNicknameReady: profile.wechatNicknameReady,
      authState: {
        ...authState,
        lastLoginText: authApi.formatLoginTime(authState.lastLoginAt),
        loginCodePreview: authState.loginCode ? `${authState.loginCode.slice(0, 8)}...` : "还没拿到"
      },
      myPlans: summary.myPlans,
      requestedPlans: summary.requestedPlans
    });
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      form: {
        ...this.data.form,
        [field]: event.detail.value
      }
    });
  },

  handlePickerChange(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      form: {
        ...this.data.form,
        [field]: Number(event.detail.value)
      }
    });
  },

  onChooseAvatar(event) {
    const avatarUrl = event.detail && event.detail.avatarUrl ? event.detail.avatarUrl : "";
    if (!avatarUrl) return;

    this.setData({
      avatarUrl,
      wechatNicknameReady: true
    });
  },

  saveProfile() {
    const { form, neighborhoods, languages } = this.data;
    const displayName = String(form.displayName || "").trim();

    if (!displayName) {
      wx.showToast({
        title: "请先填昵称",
        icon: "none"
      });
      return;
    }

    profileApi.saveProfile({
      displayName,
      homeNeighborhood: neighborhoods[form.homeNeighborhoodIndex].value,
      languagePreference: languages[form.languageIndex].value,
      avatarUrl: this.data.avatarUrl,
      wechatNicknameReady: this.data.wechatNicknameReady || Boolean(this.data.avatarUrl)
    });

    wx.showToast({
      title: "已保存",
      icon: "success"
    });

    this.refreshPage();
  },

  refreshWechatLogin() {
    wx.showLoading({
      title: "刷新中"
    });

    authApi.ensureLogin().then((authState) => {
      const app = getApp();
      if (app && app.globalData) {
        app.globalData.authState = authState;
      }

      wx.hideLoading();
      wx.showToast({
        title: "已刷新登录态",
        icon: "success"
      });
      this.refreshPage();
    });
  },

  goCreate() {
    wx.switchTab({
      url: "/pages/create/create"
    });
  },

  findOptionIndex(list, value) {
    const index = list.findIndex((item) => item.value === value);
    return index === -1 ? 0 : index;
  }
});
