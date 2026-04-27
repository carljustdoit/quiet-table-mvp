const authApi = require("./utils/auth");
const { RUNTIME_CONFIG } = require("./utils/runtime");

App({
  globalData: {
    authState: authApi.DEFAULT_AUTH_STATE,
    cloudReady: false
  },

  onLaunch() {
    if (RUNTIME_CONFIG.cloud.enabled && wx.cloud) {
      wx.cloud.init({
        env: RUNTIME_CONFIG.cloud.envId,
        traceUser: true
      });
      this.globalData.cloudReady = true;
    }

    if (RUNTIME_CONFIG.auth.enabled) {
      authApi.ensureLogin().then((authState) => {
        this.globalData.authState = authState;
      });
      return;
    }

    this.globalData.authState = authApi.loadAuthState();
  }
});
