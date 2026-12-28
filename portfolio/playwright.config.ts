import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 3,
  use: { baseURL: "http://localhost:3100" },
  webServer: { command: "npm run build && npx next start -p 3100", url: "http://localhost:3100", timeout: 120_000 },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }, // Playwright's own Chromium has no H.264
    { name: "safari", use: devices["Desktop Safari"] },
    { name: "iphone", use: devices["iPhone 15"] },
  ],
});
