import { expect, test, vao } from './chung'
test.use({ serviceWorkers: 'allow' })
test('tắt mạng, mở lại app vẫn tra được giá và không bị đăng xuất', async ({ page, context, mc }) => {
  await mc.themHang({ ten: 'Gạo offline', gia_ban: 32000 }); await vao(page, mc)
  await page.evaluate(async () => { await navigator.serviceWorker.ready; while (!(await caches.keys()).length) await new Promise((r) => setTimeout(r, 100)) })
  await page.waitForTimeout(800)
  await context.setOffline(true); await page.reload()
  await page.getByLabel('Tìm tên hàng').first().fill('gao'); await expect(page.getByRole('button', { name: /Gạo offline/ })).toContainText('32.000đ')
  await expect(page.getByText('Mất mạng, chỉ xem giá')).toBeVisible()
})
