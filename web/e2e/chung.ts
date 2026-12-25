import { test as goc, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { khoiDong, type MayChu } from '../../backend/tests/may_chu'
export const test = goc.extend<object, { mc: MayChu }>({
  mc: [async ({}, dung) => { const m = await khoiDong(resolve(import.meta.dirname, process.env.DIST ?? '../dist')); await dung(m); await m.dung() }, { scope: 'worker', timeout: 60000 }]
})
export { expect }
export async function vao(p: Page, mc: MayChu, ten: 'me' | 'ba' = 'me') {
  // Lấy token bằng API để không đụng rate limit đăng nhập giữa các test
  const { j } = await mc.me('GET', `/api/collections/users/records?filter=${encodeURIComponent(`username='${ten}'`)}`)
  await p.addInitScript(([t, r]) => localStorage.setItem('pocketbase_auth', JSON.stringify({ token: t, record: r })), [ten === 'me' ? mc.tokenMe : mc.tokenBa, j.items[0]] as const)
  await p.goto(mc.url)
  await expect(p.getByRole('button', { name: 'Quét mã vạch' })).toBeVisible()
}
export const di = (p: Page, d: string) => p.evaluate((x) => { location.hash = '#/' + x }, d)
/** Vào bằng tài khoản admin. Trên máy tính phải ra thẳng trang quản trị. */
export async function vaoChu(p: Page, mc: MayChu) {
  const { j } = await mc.chu('GET', `/api/collections/users/records?filter=${encodeURIComponent("username='chu'")}`)
  await p.addInitScript(([t, r]) => { if (!localStorage.getItem('da-vao')) { localStorage.setItem('pocketbase_auth', JSON.stringify({ token: t, record: r })); localStorage.setItem('da-vao', '1') } }, [mc.tokenChu, j.items[0]] as const)
  await p.goto(mc.url)
  if (p.viewportSize()!.width < 1024) { await expect(p.getByRole('button', { name: 'Quét mã vạch' })).toBeVisible(); await di(p, 'admin') }
  await expect(p.getByRole('heading', { name: 'Tổng quan' })).toBeVisible()
}
