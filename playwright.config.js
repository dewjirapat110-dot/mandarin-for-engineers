import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 45000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4193/mandarin-for-engineers/",
    channel: "chrome",
    launchOptions: {
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
      ],
    },
  },
  globalSetup: "./tests/server.mjs",
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 980 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
