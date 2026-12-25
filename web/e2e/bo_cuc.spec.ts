import { expect, test, vao, di } from './chung'
import { mkdirSync } from 'node:fs'
test('không tràn, không đè ở mọi màn hình', async ({ page, mc }, info) => {
  test.setTimeout(45000)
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
        if (a.contains(b) || b.contains(a) || a.closest('.o-hang') && a.closest('.o-hang') === b.closest('.o-hang') || a.parentElement === b.parentElement && b.closest('.relative') && a.tagName === 'INPUT') continue
        if (!!a.closest('.thanh-day') !== !!b.closest('.thanh-day')) continue // thanh nút dính đáy hộp, nội dung cuộn bên dưới
        if (a.closest('.cuon') !== b.closest('.cuon') || a.closest('.overflow-x-auto') !== b.closest('.overflow-x-auto') || !!a.closest('dialog') !== !!b.closest('dialog')) continue
        const x = a.getBoundingClientRect(), y = b.getBoundingClientRect()
        if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) kq.push(`"${a.textContent?.trim().slice(0, 25)}" đè "${b.textContent?.trim().slice(0, 25)}"`)
      }
      for (const e of document.querySelectorAll('.o-ngay')) if (thay(e) && e.scrollWidth > e.clientWidth) kq.push('ngày bị cắt chữ')
      return kq
    })
    expect.soft(loi, ten).toEqual([])
  }
  await xem('01-ban-trong')
  await page.getByLabel('Tìm tên hàng').first().fill('nuoc giai khat'); await xem('02-ban-tim')
  await page.getByRole('button', { name: dai }).click(); await page.getByLabel('Thêm một').click(); await xem('03-gio')
  await page.getByRole('button', { name: 'Xem đơn' }).click(); await xem('03b-xac-nhan')
  await page.getByRole('button', { name: 'Chuyển khoản' }).click(); await xem('03c-chuyen-khoan'); await page.getByRole('button', { name: 'Tiền mặt' }).click()
  await page.getByLabel(/^Sửa giá/).click(); await xem('04-sua-gia'); await page.keyboard.press('Escape')
  const [c] = await mc.ds('cai_dat'); await mc.me('PATCH', `/api/collections/cai_dat/records/${c.id}`, { bin: '970418', so_tk: '1234567890123456789', ten_tk: 'NGUYEN THI HOANG PHUONG THAO NGUYEN' })
  await di(page, 'ban/quet'); await page.getByLabel('Gõ mã vạch').fill('8934563138165'); await page.getByRole('button', { name: 'Tìm', exact: true }).click(); await xem('05b-quet-thay')
  await di(page, 'quan-ly'); await page.getByRole('button', { name: 'Thu tiền nhanh' }).click(); await page.getByLabel('Thu bao nhiêu?').last().fill('1199999988'); await page.getByRole('button', { name: 'Xong' }).click(); await xem('19-qr'); await page.keyboard.press('Escape')
  await di(page, 'hoa-don'); await page.getByLabel('Bộ lọc').click(); await page.getByRole('button', { name: 'Chọn ngày' }).click(); await xem('20-loc'); await page.keyboard.press('Escape')
  await di(page, 'hang'); await page.getByLabel('Xem dạng lưới').click(); await xem('21-hang-luoi'); await page.getByLabel('Sắp xếp', { exact: true }).click(); await xem('34-sap'); await page.keyboard.press('Escape'); await page.getByLabel('Xem dạng danh sách').click()
  await di(page, 'hoa-don'); await page.getByRole('button', { name: /^Đơn nháp ?\d*$/ }).click(); await xem('24-tab-nhap'); await page.getByRole('button', { name: 'Tất cả' }).first().click()
  const M: [string, string][] = [['05-quet', 'ban/quet'], ['06-nhap', 'ban/nhap'], ['07-hang', 'hang'], ['08-ct', `hang/ct/${id}`], ['09-moi', 'hang/moi?ma=0123456789012'], ['10-nhap-hang', `hang/nhap/${id}`], ['11-kiem', `hang/kiem/${id}`], ['12-han', 'hang/han'], ['13-hoa-don', 'hoa-don'], ['14-ct-hd', `hoa-don/${hd.id}`], ['15-quan-ly', 'quan-ly'], ['15b-bao-cao', 'quan-ly/bao-cao'], ['15c-thu-chi', 'quan-ly/thu-chi'], ['16-ds', 'quan-ly/hang'], ['17-import', 'quan-ly/import'], ['22-ma-qr', 'quan-ly/qr'], ['26-nhom', 'quan-ly/nhom'], ['27-sua-nhom', 'quan-ly/nhom/' + encodeURIComponent('Nước ngọt và đồ uống có ga')], ['28-nhom-moi', 'quan-ly/nhom-moi'], ['18-lich-su', `hang/lich-su/${id}`]]
  const toi = (await mc.ds('users', "username='me'"))[0].id, nay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)
  await mc.me('POST', '/api/collections/thu_chi/records', { khoa: mc.khoa(), loai: 'chi', so_tien: 9999999999, nhom: 'Nhập hàng', ghi_chu: dai, ngay: nay, nguoi_tao: toi })
  for (const [ten, d] of M) { await di(page, d); await xem(ten) }
  for (const [ten, d] of [['08b-ct-duoi', `hang/ct/${id}`], ['14b-ct-hd-duoi', `hoa-don/${hd.id}`]]) { await di(page, d); await page.waitForTimeout(400); await page.evaluate(() => document.querySelectorAll('.cuon').forEach((e) => (e.scrollTop = e.scrollHeight))); await xem(ten) }
  await di(page, 'quan-ly/hang'); await page.getByLabel('Chọn cả trang').last().check(); await page.evaluate(() => document.querySelectorAll('.cuon').forEach((e) => (e.scrollTop = e.scrollHeight))); await xem('30-phan-trang'); await page.getByRole('button', { name: 'Bộ lọc' }).last().click(); await page.getByRole('dialog').getByLabel('Hạn dùng', { exact: true }).selectOption('chon'); await page.getByRole('dialog').getByLabel('Tình trạng').selectOption(''); await page.getByRole('dialog').getByLabel('Giá bán từ').fill('5000'); await xem('32-loc-hang'); await page.getByRole('dialog').evaluate((e) => (e.scrollTop = e.scrollHeight)); { const g = (await page.getByRole('dialog').getByRole('group', { name: 'Còn thiếu' }).boundingBox())!, t = (await page.locator('.thanh-day').boundingBox())!, h = (await page.getByRole('dialog').boundingBox())!; expect(g.y + g.height).toBeLessThanOrEqual(t.y + 1); expect(t.y + t.height).toBeLessThanOrEqual(h.y + h.height + 1) } await xem('32b-loc-duoi'); await page.keyboard.press('Escape'); await xem('33-dang-loc'); await page.getByRole('button', { name: 'Xoá hết' }).last().click(); await page.getByLabel('Chọn cả trang').last().check(); await page.getByRole('button', { name: 'Xuất Excel' }).last().click(); await xem('31-xuat'); await page.keyboard.press('Escape')
  await di(page, `hang/ct/${id}`); await page.getByRole('button', { name: 'Sửa sản phẩm' }).click(); await xem('38-sua-hang'); await di(page, 'quan-ly/nhom/' + encodeURIComponent('Nước ngọt và đồ uống có ga')); await page.getByRole('button', { name: 'Sửa nhóm' }).click(); await xem('39-sua-nhom')
  await di(page, 'quan-ly/qr'); await page.getByRole('button', { name: 'Sửa tài khoản' }).click(); await xem('29-sua-tk')
  await di(page, 'quan-ly/thu-chi'); await page.getByRole('button', { name: 'Thêm chi' }).click(); await xem('23-phieu-chi'); await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /9.999.999.999/ }).click(); await xem('36-xem-chi'); await page.getByRole('dialog').getByRole('button', { name: 'Sửa', exact: true }).click(); await xem('37-sua-chi'); await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Chọn ngày' }).click(); await xem('25-thu-chi-ngay')
  await di(page, 'quan-ly/bao-cao'); await page.getByRole('button', { name: 'Chọn ngày' }).last().click(); await xem('35-bao-cao-ngay')
  // Dòng cuối danh sách phải cuộn tới được, không bị thanh tab che
  await di(page, 'hang'); await page.getByText('Tải lại', { exact: true }).waitFor()
  for (let i = 0; i < 6; i++) { await page.evaluate(() => document.querySelectorAll('.cuon').forEach((e) => (e.scrollTop = e.scrollHeight))); await page.waitForTimeout(120) }
  const cuoi = page.locator('main button', { hasText: dai }).filter({ visible: true }).last()
  const a = (await cuoi.boundingBox())!, b = (await page.getByRole('navigation').boundingBox())!
  expect(a.y + a.height).toBeLessThanOrEqual(b.y)
})
