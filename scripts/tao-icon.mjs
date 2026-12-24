// Vẽ icon app từ SVG bằng Chromium của Playwright.
import { chromium } from '@playwright/test'
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><rect width="512" height="512" fill="#15803d"/>
<g fill="none" stroke="#fff" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"><path d="M132 236v138h248V236"/><path d="M216 374v-78h80v78"/></g>
<path d="M136 130h240l32 78a40 40 0 0 1-76 12 40 40 0 0 1-76 0 40 40 0 0 1-76 0 40 40 0 0 1-76-12z" fill="#fff"/></svg>`
const b = await chromium.launch()
for (const n of [180, 192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } })
  await p.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`)
  await p.screenshot({ path: new URL(`../web/public/icon-${n}.png`, import.meta.url).pathname.slice(process.platform === 'win32' ? 1 : 0) })
}
await b.close()
