const AUTH_KEY = "quiet-table-auth-v1";

const DEFAULT_AUTH_STATE = {
  hasCode: false,
  loginCode: "",
  lastLoginAt: "",
  loginError: ""
};

function loadAuthState() {
  try {
    const raw = wx.getStorageSync(AUTH_KEY) || {};
    return normalizeAuthState(raw);
  } catch (error) {
    return normalizeAuthState({});
  }
}

function saveAuthState(state) {
  const normalized = normalizeAuthState(state);
  wx.setStorageSync(AUTH_KEY, normalized);
  return normalized;
}

function ensureLogin() {
  return new Promise((resolve) => {
    wx.login({
      success(res) {
        if (res.code) {
          resolve(
            saveAuthState({
              hasCode: true,
              loginCode: res.code,
              lastLoginAt: new Date().toISOString(),
              loginError: ""
            })
          );
          return;
        }

        resolve(
          saveAuthState({
            hasCode: false,
            loginCode: "",
            lastLoginAt: "",
            loginError: "没有拿到微信登录 code"
          })
        );
      },
      fail(error) {
        resolve(
          saveAuthState({
            hasCode: false,
            loginCode: "",
            lastLoginAt: "",
            loginError: error && error.errMsg ? error.errMsg : "wx.login 失败"
          })
        );
      }
    });
  });
}

function clearAuthState() {
  wx.removeStorageSync(AUTH_KEY);
  return normalizeAuthState({});
}

function normalizeAuthState(state) {
  const safe = state || {};
  return {
    hasCode: Boolean(safe.hasCode),
    loginCode: String(safe.loginCode || ""),
    lastLoginAt: String(safe.lastLoginAt || ""),
    loginError: String(safe.loginError || "")
  };
}

function formatLoginTime(isoString) {
  if (!isoString) return "还没获取";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "还没获取";
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

module.exports = {
  DEFAULT_AUTH_STATE,
  clearAuthState,
  ensureLogin,
  formatLoginTime,
  loadAuthState,
  saveAuthState
};
