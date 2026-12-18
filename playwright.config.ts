import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/browser.spec.ts",
  timeout: 120000,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    channel: process.env.CI ? undefined : "chrome",
  },
});
