import type { CapacitorConfig } from "@capacitor/cli";

const appUrl = process.env.OPENCUT_APP_URL ?? "http://10.0.2.2:3000";
const offlineMode = process.env.OPENCUT_ANDROID_OFFLINE === "1";

const config: CapacitorConfig = {
  appId: "app.opencut.mobile",
  appName: "OpenCut",
  webDir: "www",
  ...(offlineMode
    ? {}
    : {
        server: {
          url: appUrl,
          cleartext: true
        }
      })
};

export default config;
