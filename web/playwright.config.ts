import { defineConfig } from '@playwright/test'
const co = (width: number, height: number, touch = true) => ({ viewport: { width, height }, hasTouch: touch })
export default defineConfig({
  testDir: 'e2e', timeout: 25000, fullyParallel: true, workers: 4, reporter: 'line',
  use: { actionTimeout: 6000, serviceWorkers: 'block', screenshot: 'only-on-failure', locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' },
  projects: [
    { name: 'luong', testMatch: /luong|camera|pwa/, use: { browserName: 'chromium', ...co(390, 844) } },
    { name: 'iphone', testMatch: /luong|bo_cuc|admin/, use: { browserName: 'webkit', ...co(390, 844) } },
    { name: 'nho', testMatch: /bo_cuc/, use: { browserName: 'chromium', ...co(360, 640) } },
    { name: 'bang', testMatch: /bo_cuc/, use: { browserName: 'chromium', ...co(768, 1024) } },
    { name: 'maytinh', testMatch: /bo_cuc|admin/, use: { browserName: 'chromium', ...co(1366, 768, false) } },
    { name: 'chuto', testMatch: /bo_cuc/, use: { browserName: 'chromium', ...co(360, 740) }, metadata: { co: '18.7px' } }
  ]
})
