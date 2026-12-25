import * as XLSX from 'xlsx'
import { readFileSync } from 'node:fs'
import { expect, test, vao, vaoChu, di } from './chung'
const menu = (page: any, ten: string) => page.getByRole('navigation', { name: 'Quản trị' }).getByRole('button', { name: ten, exact: true })

test('admin: người thường không thấy, admin có tổng quan và mọi mục không tràn', async ({ page, mc, browser }, tt) => {
  const c = await browser.newContext(), p2 = await c.newPage(); await vao(p2, mc); await di(p2, 'admin'); await expect(p2.getByRole('button', { name: 'Quét mã vạch' })).toBeVisible(); await expect(p2.getByRole('navigation', { name: 'Quản trị' })).toHaveCount(0); await di(p2, 'quan-ly'); await expect(p2.getByRole('button', { name: 'Báo cáo' })).toBeVisible(); await expect(p2.getByRole('button', { name: 'Quản trị' })).toHaveCount(0); await c.close()
  const k = mc.khoa(), id = await mc.themHang({ ten: 'Nước giải khát có ga hương vị trái cây nhiệt đới siêu dài ' + k, nhom: 'Nước ngọt ' + k, gia_ban: 99000, gia_nhap: 70000, han_dung: '2020-01-01' })
  for (let i = 0; i < 3; i++) await mc.ba('POST', '/api/tiem/ban', { khoa: mc.khoa(), dong: [{ san_pham: id, so_luong: i + 1, gia: 99000 }] })
  await vaoChu(page, mc)
  const xem = async (ten: string) => {
    await page.waitForTimeout(300); await page.screenshot({ path: `test-results/anh/${tt.project.name}-ad-${ten}.png` })
    expect.soft(await page.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll<HTMLElement>('main button, main p, main h1, main h2, main .the, dialog button')].filter((e) => { if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('.overflow-x-auto')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 1 || r.left < -1 || (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2)) }).map((e) => e.textContent!.trim().slice(0, 40)) }), ten).toEqual([])
  }
  await expect(page.getByText('món đã quá hạn dùng')).toBeVisible(); await expect(page.locator('li', { hasText: 'Nước ngọt ' + k })).toBeVisible(); await xem('1-tong-quan')
  await page.evaluate(() => document.querySelectorAll('.cuon').forEach((e) => (e.scrollTop = 700))); await xem('1b-tong-quan')
  for (const [ten, tep] of [['Đơn hàng', '2-don'], ['Thu chi', '3-thu-chi'], ['Danh sách hàng', '4-hang'], ['Nhóm hàng', '5-nhom'], ['Tài khoản', '6-tai-khoan'], ['Nhật ký', '7-nhat-ky'], ['Sao lưu', '8-sao-luu'], ['Máy chủ', '9-may-chu']]) { await menu(page, ten).click(); await expect(page.getByRole('heading', { name: ten, level: 1 }).last()).toBeVisible(); await xem(tep); if (tt.project.name === 'maytinh') expect.soft(await page.locator('main .overflow-x-auto').filter({ visible: true }).evaluateAll((ds) => ds.filter((e) => e.scrollWidth > e.clientWidth + 1).length), ten + ' bảng bị cắt').toBe(0) }
  await menu(page, 'Danh sách hàng').click(); await page.getByLabel('Tìm tên hoặc mã vạch').fill(k); await page.locator('tbody').getByRole('button', { name: k }).click(); await expect(page.getByText('Chi tiết sản phẩm')).toBeVisible(); await page.getByLabel('Quay lại').click(); await expect(page.getByLabel('Tìm tên hoặc mã vạch')).toHaveValue(k) // về đúng chỗ cũ
  await menu(page, 'Vào app bán hàng').click(); await expect(page.getByRole('button', { name: 'Quét mã vạch' })).toBeVisible(); await page.goBack(); await expect(menu(page, 'Tổng quan')).toBeVisible()
})
test('admin: báo cáo Excel khớp số trên màn', async ({ page, mc }) => {
  test.skip(test.info().project.name === 'iphone', 'iPhone mở bảng Chia sẻ, không tải file')
  await mc.me('POST', '/api/tiem/ban', { khoa: mc.khoa(), dong: [{ san_pham: await mc.themHang(), so_luong: 1, gia: 12345 }] })
  await vaoChu(page, mc); await page.getByRole('button', { name: 'Hôm nay' }).click(); const the = page.locator('.the', { hasText: /^Doanh thu/ }).first(); await expect(the).toContainText('đ')
  await expect(page.getByRole('button', { name: 'Tải lại' })).toBeEnabled(); const cho = page.waitForEvent('download'); await page.getByRole('button', { name: 'Xuất Excel' }).click(); const f = await cho, wb = XLSX.read(readFileSync(await f.path()))
  expect(wb.SheetNames).toEqual(['Tổng quan', 'Theo ngày', 'Bán chạy', 'Theo nhóm', 'Theo người bán', 'Thu chi'])
  const dt = (XLSX.utils.sheet_to_json(wb.Sheets['Tổng quan'], { header: 1 }) as any[][]).find((x) => x[0] === 'Doanh thu')![1]; await expect(the).toContainText(dt.toLocaleString('vi-VN') + 'đ')
})
test('admin: thêm, sửa, khoá tài khoản; bị khoá thì không vào được', async ({ page, mc, browser }) => {
  const u = 'tk' + Date.now().toString(36); await vaoChu(page, mc); await menu(page, 'Tài khoản').click(); const hop = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Thêm tài khoản' }).click(); await page.getByLabel('Tên đăng nhập').fill(u); await page.getByLabel('Tên hiển thị').fill('Cô ' + u); await page.getByLabel('Mật khẩu').fill('123'); await hop.getByRole('button', { name: 'Thêm', exact: true }).click(); await expect(hop.getByRole('alert')).toContainText('8 ký tự')
  await page.getByLabel('Mật khẩu').fill('matkhau12345'); await hop.getByRole('button', { name: 'Thêm', exact: true }).click(); const the = page.getByRole('row').filter({ hasText: u }); await expect(the).toBeVisible()
  const c = await browser.newContext({ extraHTTPHeaders: { 'CF-Connecting-IP': '9.9.9.' + Math.ceil(Math.random() * 250) } }), p2 = await c.newPage(), dn = async () => { await p2.goto(mc.url); await p2.getByLabel('Tên đăng nhập').fill(u); await p2.getByLabel('Mật khẩu', { exact: true }).fill('matkhau12345'); await p2.getByRole('button', { name: 'Đăng nhập' }).click() }
  await dn(); await expect(p2.getByRole('button', { name: 'Quét mã vạch' })).toBeVisible()
  await the.getByRole('button', { name: 'Khoá', exact: true }).click(); await hop.getByRole('button', { name: 'Khoá', exact: true }).click(); await expect(the).toContainText('Đang khoá')
  await dn().catch(() => {}); await expect(p2.getByRole('button', { name: 'Đăng nhập' })).toBeVisible(); await dn(); await expect(p2.getByRole('alert')).toContainText('đang bị khoá'); await c.close()
  await the.getByRole('button', { name: 'Mở khoá' }).click(); await expect(the.getByText('Đang khoá')).toHaveCount(0)
  await the.getByRole('button', { name: 'Sửa' }).click(); await expect(hop.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled(); await page.getByLabel('Tên hiển thị').fill('Dì ' + u); await hop.getByRole('button', { name: 'Lưu thay đổi' }).click(); await expect(the).toContainText('Dì ' + u)
  await expect(page.getByRole('row').filter({ hasText: 'Chủ tiệm' }).getByRole('button', { name: 'Khoá', exact: true })).toHaveCount(0)
  await menu(page, 'Nhật ký').click(); await page.getByRole('button', { name: 'Hệ thống', exact: true }).click(); await expect(page.getByText(`Tài khoản ${u}: khoá`)).toBeVisible()
})
test('admin: sao lưu, tải về, đổi lịch', async ({ page, mc }) => {
  await vaoChu(page, mc); await menu(page, 'Sao lưu').click(); await page.getByRole('button', { name: 'Tạo bản sao lưu' }).click(); await expect(page.getByText('Đã tạo bản sao lưu')).toBeVisible({ timeout: 15000 }); await expect(page.getByText('Tạo bằng tay').first()).toBeVisible()
  if (test.info().project.name !== 'iphone') { const cho = page.waitForEvent('download'); await page.getByRole('button', { name: 'Tải về' }).first().click(); const f = await cho; expect(f.suggestedFilename()).toMatch(/^tay-.*\.zip$/); expect(readFileSync(await f.path()).subarray(0, 2).toString()).toBe('PK') }
  await page.getByRole('button', { name: 'Sửa lịch' }).click(); await page.getByLabel('Lúc', { exact: true }).selectOption('23'); await page.getByLabel('Giữ lại').selectOption('30'); await page.getByRole('button', { name: 'Lưu lịch' }).click(); await expect(page.getByText('Lúc 23 giờ, giữ 30 bản')).toBeVisible()
})
test('admin: mọi danh sách là bảng có phân trang, không lặp không sót', async ({ page, mc }) => {
  const k = 'PT' + Date.now().toString(36), id = await mc.themHang({ ten: 'Hàng ' + k, nhom: 'Nhóm 00 ' + k }), nay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), toi = (await mc.ds('users', "username='me'"))[0].id
  for (let i = 0; i < 23; i++) { const r = await mc.me('POST', '/api/tiem/ban', { khoa: mc.khoa(), ten_khach: k, dong: [{ san_pham: id, so_luong: 1, gia: 15000 }] }); expect(r.s).toBe(200); if (!i) await mc.me('POST', `/api/tiem/huy/${r.j.id}`) }
  for (let i = 1; i < 12; i++) { await mc.themHang({ ten: `Hàng ${k} ${i}`, nhom: `Nhóm ${String(i).padStart(2, '0')} ${k}` }); expect((await mc.me('POST', '/api/collections/thu_chi/records', { khoa: mc.khoa(), loai: 'chi', so_tien: 1000 + i, nhom: 'Khác', ghi_chu: k, ngay: nay, nguoi_tao: toi })).s).toBe(200) }
  for (let i = 0; i < 12; i++) expect((await mc.me('POST', '/api/tiem/don-nhap', { khoa: mc.khoa(), ten_goi: `${k}-${i}`, dong: [{ san_pham: id, ten: 'Hàng ' + k, don_vi: 'gói', so_luong: 1, gia: 15000 }] })).s).toBe(200)
  await vaoChu(page, mc)
  const bang = (ten: string) => page.getByRole('table', { name: ten, exact: true }), dong = (ten: string) => bang(ten).locator('tbody tr'), pt = page.locator('main').getByRole('navigation', { name: 'Phân trang' }).filter({ visible: true })
  await menu(page, 'Đơn hàng').click(); await page.getByLabel('Tìm mã đơn').filter({ visible: true }).fill(k); await expect(page.getByText('trong 23 đơn')).toBeVisible(); await page.getByLabel('Số đơn mỗi trang').selectOption('10'); await expect(dong('Đơn hàng')).toHaveCount(10)
  const ma = new Set<string>()
  for (const n of [1, 2, 3]) { await pt.getByLabel('Trang ' + n, { exact: true }).click(); await expect(page.getByText(`${(n - 1) * 10 + 1}–${Math.min(23, n * 10)} trong 23 đơn`)).toBeVisible(); await expect(bang('Đơn hàng')).toHaveAttribute('aria-busy', 'false'); await expect(dong('Đơn hàng')).toHaveCount(n === 3 ? 3 : 10); for (const m of await dong('Đơn hàng').locator('td:first-child').allTextContents()) ma.add(m) }
  expect(ma.size).toBe(23)
  await dong('Đơn hàng').first().getByRole('button').click(); await expect(page.getByLabel('Quay lại')).toBeVisible(); await page.getByLabel('Quay lại').click(); await expect(page.getByText('21–23 trong 23 đơn')).toBeVisible() // xem đơn xong vẫn ở trang cũ
  await page.getByRole('button', { name: 'Đã huỷ', exact: true }).filter({ visible: true }).click(); await expect(page.getByText('1–1 trong 1 đơn')).toBeVisible() // đổi lọc thì về trang đầu
  await page.getByRole('button', { name: /^Đơn nháp \(/ }).click(); await expect(page.getByText('1–10 trong 12 đơn')).toBeVisible(); await pt.getByLabel('Trang sau').click(); await expect(dong('Đơn nháp')).toHaveCount(2)
  await page.screenshot({ path: `test-results/anh/${test.info().project.name}-ad-nhap.png` })
  await bang('Đơn nháp').getByLabel(/^Xoá nháp/).first().click(); await page.getByRole('dialog').getByRole('button', { name: 'Xoá', exact: true }).click(); await expect(page.getByText('11–11 trong 11 đơn')).toBeVisible()
  await bang('Đơn nháp').getByLabel(/^Xoá nháp/).click(); await page.getByRole('dialog').getByRole('button', { name: 'Xoá', exact: true }).click(); await expect(page.getByText('1–10 trong 10 đơn')).toBeVisible(); await expect(dong('Đơn nháp')).toHaveCount(10) // hết dòng ở trang cuối thì lùi trang
  await menu(page, 'Nhóm hàng').click(); await pt.getByLabel('Trang sau').click(); await expect(pt.getByLabel('Trang 2', { exact: true })).toHaveAttribute('aria-current', 'page'); await expect(dong('Nhóm hàng').first()).toBeVisible()
  await menu(page, 'Thu chi').click(); await expect(dong('Thu chi')).toHaveCount(10); await pt.getByLabel('Trang sau').click(); await expect(dong('Thu chi').first()).toBeVisible(); await page.getByRole('button', { name: 'Chi', exact: true }).click(); await expect(pt.getByLabel('Trang 1', { exact: true })).toHaveAttribute('aria-current', 'page')
  await menu(page, 'Nhật ký').click(); await expect(dong('Nhật ký')).toHaveCount(10); const dau = await dong('Nhật ký').allTextContents(); await pt.getByLabel('Trang 2', { exact: true }).click(); await expect(dong('Nhật ký').first()).not.toHaveText(dau[0])
  for (const [m, b] of [['Tài khoản', 'Tài khoản'], ['Sao lưu', 'Các bản sao lưu'], ['Máy chủ', 'Lỗi máy chủ'], ['Danh sách hàng', '']]) { await menu(page, m).click(); if (b) await expect(bang(b)).toBeVisible(); else await expect(pt).toBeVisible() }
})
