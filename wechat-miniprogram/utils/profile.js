const PROFILE_KEY = "quiet-table-profile-v1";
const plansApi = require("./plans");

const DEFAULT_PROFILE = {
  displayName: "小林",
  homeNeighborhood: "Bellevue",
  languagePreference: "mandarin_english",
  avatarUrl: "",
  wechatNicknameReady: false
};

function loadProfile() {
  try {
    const raw = wx.getStorageSync(PROFILE_KEY) || {};
    return normalizeProfile(raw);
  } catch (error) {
    return normalizeProfile({});
  }
}

function saveProfile(profile) {
  const normalized = normalizeProfile(profile);
  wx.setStorageSync(PROFILE_KEY, normalized);
  return normalized;
}

function normalizeProfile(profile) {
  const safe = profile || {};
  const neighborhoodValues = plansApi.FORM_OPTIONS.neighborhoods.map((item) => item.value);
  const languageValues = plansApi.FORM_OPTIONS.languages.map((item) => item.value);

  return {
    displayName: String(safe.displayName || DEFAULT_PROFILE.displayName).trim() || DEFAULT_PROFILE.displayName,
    homeNeighborhood: neighborhoodValues.includes(safe.homeNeighborhood) ? safe.homeNeighborhood : DEFAULT_PROFILE.homeNeighborhood,
    languagePreference: languageValues.includes(safe.languagePreference) ? safe.languagePreference : DEFAULT_PROFILE.languagePreference,
    avatarUrl: String(safe.avatarUrl || DEFAULT_PROFILE.avatarUrl),
    wechatNicknameReady: Boolean(safe.wechatNicknameReady)
  };
}

module.exports = {
  DEFAULT_PROFILE,
  loadProfile,
  saveProfile
};
