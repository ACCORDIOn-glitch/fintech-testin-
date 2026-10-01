import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "swagger.spec.ts",
  timeout: 120000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3461",
  },
});
