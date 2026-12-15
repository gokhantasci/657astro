import { defineConfig, devices } from '@playwright/test';
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4321';
const webkitMobil = process.env.GYS_QA_WEBKIT === '1';
export default defineConfig({
 testDir: './tests', fullyParallel: false, workers: 1, reporter: 'list',
 use: { baseURL, headless: true, ...(!webkitMobil && process.platform === 'win32' ? { channel: 'msedge' } : {}) },
 projects: webkitMobil ? [{ name: 'webkit-mobile', use: { ...devices['iPhone 13'], baseURL } }] : undefined,
 webServer: { command: process.env.PLAYWRIGHT_BASE_URL?'npm run preview -- --port 4322':'npm run dev', url: baseURL, reuseExistingServer: true, timeout: 120000 },
});
