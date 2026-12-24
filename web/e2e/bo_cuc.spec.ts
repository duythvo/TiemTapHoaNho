import { expect, test, vao, di } from './chung'
import { mkdirSync } from 'node:fs'
test('không tràn, không đè ở mọi màn hình', async ({ page, mc }, info) => {
  const dai = 'Nước giải khát có ga hương vị trái cây nhiệt đới siêu dài loại đặc biệt phiên bản Tết 2027'
  const id = await mc.themHang({ ten: dai, gia_ban: 99999999, gia_nhap: 88888888, han_dung: '2020-01-01', barcode: '8934563138165', vi_tri: 'Kệ số 3 bên trái cửa ra vào', nhom: 'Nước ngọt và đồ uống có ga' })
  for (let i = 0; i < 45; i++) await mc.themHang({ ten: `Hàng số ${i}`, muc_sap_het: 5 })
  const hd = (await mc.me('POST', '/api/tiem/ban', { khoa: mc.khoa(), dong: [{ san_pham: id, so_luong: 12, gia: 99999999 }] })).j
  await mc.me('POST', '/api/tiem/don-nhap', { khoa: mc.khoa(), ten_goi: 'Cô Ba bán bún riêu đầu hẻm nhà có cây xoài', dong: [{ san_pham: id, ten: dai, so_luong: 3, gia: 99999999, don_vi: 'gói' }] })
  if (info.project.metadata.co) await page.addInitScript((c) => addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = c }), info.project.metadata.co)
  await vao(page, mc)
  mkdirSync('test-results/anh', { recursive: true })
  const xem = async (ten: string) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: `test-results/anh/${info.project.name}-${ten}.png` })
    const loi = await page.evaluate(() => {
      const W = innerWidth, kq: string[] = []
      if (document.documentElement.scrollWidth > W) kq.push('trang tràn ngang')
      const thay = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !e.closest('[inert]') && getComputedStyle(e).visibility === 'visible' }
      const nut = [...document.querySelectorAll('button,input,select,label.nut-chinh,label.nut-phu,a')].filter(thay)
      for (const e of nut) {
        const r = e.getBoundingClientRect(), t = (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40)
        if (e.closest('.overflow-x-auto')) continue
        if (r.right > W + 1 || r.left < -1) kq.push(`"${t}" lọt ra ngoài màn hình`)
        if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'BUTTON' && getComputedStyle(e).overflow === 'visible') kq.push(`"${t}" chữ tràn nút`)
      }
      for (let i = 0; i < nut.length; i++) for (let j = i + 1; j < nut.length; j++) {
        const a = nut[i], b = nut[j]
        if (a.contains(b) || b.contains(a) || a.parentElement === b.parentElement && b.closest('.relative') && a.tagName === 'INPUT') continue
        if (a.closest('.cuon') !== b.closest('.cuon') || a.closest('.overflow-x-auto') !== b.closest('.overflow-x-auto') || !!a.closest('dialog') !== !!b.closest('dialog')) continue
        const x = a.getBoundingClientRect(), y = b.getBoundingClientRect()
        if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) kq.push(`"${a.textContent?.trim().slice(0, 25)}" đè "${b.textContent?.trim().slice(0, 25)}"`)
      }
      return kq
    })
    expect.soft(loi, ten).toEqual([])
  }
  await xem('01-ban-trong')
  await page.getByLabel('Tìm tên hàng').first().fill('nuoc giai khat'); await xem('02-ban-tim')
  await page.getByRole('button', { name: dai }).click(); await page.getByLabel('Thêm một').click(); await xem('03-gio')
  await page.getByLabel(/^Sửa giá/).click(); await xem('04-sua-gia'); await page.keyboard.press('Escape')
  const M: [string, string][] = [['05-quet', 'ban/quet'], ['06-nhap', 'ban/nhap'], ['07-hang', 'hang'], ['08-ct', `hang/ct/${id}`], ['09-moi', 'hang/moi?ma=0123456789012'], ['10-nhap-hang', `hang/nhap/${id}`], ['11-kiem', `hang/kiem/${id}`], ['12-han', 'hang/han'], ['13-hoa-don', 'hoa-don'], ['14-ct-hd', `hoa-don/${hd.id}`], ['15-tong-quan', 'quan-ly'], ['16-ds', 'quan-ly/hang'], ['17-import', 'quan-ly/import'], ['18-sua', `hang/sua/${id}`]]
  for (const [ten, d] of M) { await di(page, d); await xem(ten) }
  // Dòng cuối danh sách phải cuộn tới được, không bị thanh tab che
  await di(page, 'hang'); await page.getByText('Tải lại', { exact: true }).waitFor()
  for (let i = 0; i < 6; i++) { await page.evaluate(() => document.querySelectorAll('.cuon').forEach((e) => (e.scrollTop = e.scrollHeight))); await page.waitForTimeout(120) }
  const cuoi = page.locator('main button', { hasText: dai }).last()
  const a = (await cuoi.boundingBox())!, b = (await page.getByRole('navigation').boundingBox())!
  expect(a.y + a.height).toBeLessThanOrEqual(b.y)
})
