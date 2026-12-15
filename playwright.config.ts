import { defineConfig } from "@playwright/test";

const puerto = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: `http://localhost:${puerto}`,
    viewport: { width: 360, height: 740 }, // celular (CA-19)
    launchOptions: process.env.NAVEGADOR ? { executablePath: process.env.NAVEGADOR } : {},
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${puerto}`,
    url: `http://localhost:${puerto}`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: { SUPABASE_SECRET_KEY: "" }, // la prueba usa los datos del navegador, nunca la base real
  },
});
