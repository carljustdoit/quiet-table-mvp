const plansApi = require("../../utils/plans");
const profileApi = require("../../utils/profile");

const DEFAULT_STATE = {
  host: "",
  time: "",
  venue: "",
  note: "",
  spots: "1",
  mealTypeIndex: 0,
  neighborhoodIndex: 0,
  paceIndex: 0,
  formatIndex: 0,
  genderIndex: 0,
  languageIndex: 0
};

Page({
  data: {
    mealTypes: plansApi.FORM_OPTIONS.mealTypes,
    neighborhoods: plansApi.FORM_OPTIONS.neighborhoods,
    paces: plansApi.FORM_OPTIONS.paces,
    formats: plansApi.FORM_OPTIONS.formats,
    genders: plansApi.FORM_OPTIONS.genders,
    languages: plansApi.FORM_OPTIONS.languages,
    form: DEFAULT_STATE
  },

  onLoad() {
    this.initializeForm();
  },

  onShow() {
    this.initializeForm();
  },

  initializeForm() {
    const profile = profileApi.loadProfile();
    this.setData({
      form: {
        ...DEFAULT_STATE,
        host: profile.displayName,
        mealTypeIndex: this.defaultMealTypeIndex(),
        neighborhoodIndex: this.findOptionIndex(this.data.neighborhoods, profile.homeNeighborhood),
        languageIndex: this.findOptionIndex(this.data.languages, profile.languagePreference),
        time: plansApi.offsetTime(45)
      }
    });
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset;
    const form = {
      ...this.data.form,
      [field]: event.detail.value
    };
    this.setData({ form });
  },

  handlePickerChange(event) {
    const { field } = event.currentTarget.dataset;
    const nextValue = Number(event.detail.value);
    const form = {
      ...this.data.form,
      [field]: nextValue
    };

    if (field === "formatIndex" && nextValue === 0) {
      form.spots = "1";
    }

    this.setData({ form });
  },

  submitCreate() {
    const { form } = this.data;
    const host = (form.host || "").trim();

    if (!host) {
      wx.showToast({
        title: "请先填名字",
        icon: "none"
      });
      return;
    }

    const newPlan = plansApi.createPlan({
      host,
      mealType: this.data.mealTypes[form.mealTypeIndex].value,
      neighborhood: this.data.neighborhoods[form.neighborhoodIndex].value,
      time: form.time,
      venue: form.venue,
      pace: this.data.paces[form.paceIndex].value,
      format: this.data.formats[form.formatIndex].value,
      spots: form.spots,
      genderPreference: this.data.genders[form.genderIndex].value,
      languagePreference: this.data.languages[form.languageIndex].value,
      note: form.note
    });

    const plans = [newPlan].concat(plansApi.loadPlans());
    plansApi.persistPlans(plans);
    profileApi.saveProfile({
      displayName: host,
      homeNeighborhood: this.data.neighborhoods[form.neighborhoodIndex].value,
      languagePreference: this.data.languages[form.languageIndex].value
    });

    wx.showToast({
      title: "已发起",
      icon: "success"
    });

    setTimeout(() => {
      wx.switchTab({
        url: "/pages/index/index"
      });
    }, 450);
  },

  defaultMealTypeIndex() {
    const mealType = plansApi.defaultMealType();
    return this.data.mealTypes.findIndex((item) => item.value === mealType);
  },

  findOptionIndex(list, value) {
    const index = list.findIndex((item) => item.value === value);
    return index === -1 ? 0 : index;
  }
});
