import { afterAll, beforeAll, expect, test } from 'vitest'
import { khoiDong, type MayChu } from './may_chu'
let m: MayChu
beforeAll(async () => { m = await khoiDong() })
afterAll(() => m.dung())
const A = '/api/tiem/admin/', nay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), K = `tu=${nay}&den=${nay}`
const nhatKy = async (them = '') => (await m.chu('GET', `${A}nhat-ky?${K}${them}`)).j

test('người thường và khách không vào được phần admin', async () => {
  const DS: [string, string][] = [['GET', `thong-ke?${K}`], ['GET', `nhat-ky?${K}`], ['GET', 'he-thong'], ['GET', 'tai-khoan'], ['POST', 'tai-khoan'], ['POST', 'tai-khoan/x'], ['POST', 'sao-luu'], ['POST', 'sao-luu/xoa'], ['POST', 'sao-luu/lich'], ['GET', 'sao-luu/a.zip']]
  for (const [c, d] of DS) { const b = c === 'POST' ? {} : undefined; expect((await m.me(c, A + d, b)).s, d).toBe(403); expect((await m.khach(c, A + d, b)).s, d).toBe(401) }
  const ba = (await m.ds('users', "username='ba'"))[0].id
  expect((await m.ba('PATCH', `/api/collections/users/records/${ba}`, { la_admin: true })).s).toBe(403)
  expect((await m.me('GET', '/api/collections/nhat_ky/records')).s).toBe(403)
})
test('tài khoản: thêm, khoá là văng ra, đổi mật khẩu, không tự khoá mình', async () => {
  const them = (o: object) => m.chu('POST', A + 'tai-khoan', { username: 'co_tu', name: 'Cô Tư', mat_khau: 'matkhau12345', ...o })
  expect((await them({ username: 'Cô Tư' })).s).toBe(400); expect((await them({ mat_khau: '123' })).j.message).toContain('8 ký tự'); expect((await them({ la_admin: true, mat_khau: '1234567890' })).j.message).toContain('có cả chữ')
  const { s, j } = await them({}); expect(s).toBe(200); expect((await them({})).j.message).toContain('Đã có tài khoản')
  const tu = m.goi(await m.vao('users', 'co_tu')); expect((await tu('GET', `/api/tiem/thong-ke?${K}`)).s).toBe(200)
  const sua = (id: string, o: object) => m.chu('POST', A + 'tai-khoan/' + id, o)
  expect((await sua(j.id, { da_khoa: true })).j.da_khoa).toBe(true); expect((await tu('GET', `/api/tiem/thong-ke?${K}`)).s).toBe(401); await expect(m.vao('users', 'co_tu')).rejects.toThrow('403')
  await sua(j.id, { da_khoa: false, mat_khau: 'khac-han-roi' }); await expect(m.vao('users', 'co_tu')).rejects.toThrow('400')
  expect((await sua(j.id, { la_admin: true })).s).toBe(400); expect((await sua(j.id, { la_admin: true, mat_khau: 'matkhau12345' })).j.la_admin).toBe(true); await m.vao('users', 'co_tu')
  const chu = (await m.ds('users', "username='chu'"))[0].id
  for (const o of [{ da_khoa: true }, { la_admin: false }]) expect((await sua(chu, o)).s).toBe(400)
  const { ds } = (await m.chu('GET', A + 'tai-khoan')).j; expect(ds.map((x: any) => x.username).sort()).toEqual(['ba', 'chu', 'co_tu', 'me']); expect(JSON.stringify(ds)).not.toMatch(/password|tokenKey/)
  expect((await nhatKy('&loai=tai_khoan')).ds.map((x: any) => x.mo_ta).join('|')).toContain('Tài khoản co_tu: khoá')
})
test('nhật ký ghi đúng ai làm gì, một việc một dòng', async () => {
  const id = await m.themHang({ ten: 'Mì nhật ký', gia_ban: 5000 }), khoa = m.khoa()
  await m.ba('PATCH', `/api/collections/san_pham/records/${id}`, { gia_ban: 6000, vi_tri: 'Kệ 1' }); await m.ba('PATCH', `/api/collections/san_pham/records/${id}`, { gia_ban: 6000 })
  for (let i = 0; i < 2; i++) await m.me('POST', '/api/tiem/nhap', { khoa, san_pham: id, so_luong: 4 })
  const hd = (await m.ba('POST', '/api/tiem/ban', { khoa: m.khoa(), dong: [{ san_pham: id, so_luong: 1, gia: 6000 }, { san_pham: await m.themHang(), so_luong: 1, gia: 1000 }] })).j; await m.me('POST', `/api/tiem/huy/${hd.id}`)
  const { ds } = await nhatKy(), co = (loai: string, chu: string) => ds.filter((x: any) => x.loai === loai && x.mo_ta.includes(chu)), ba = (await m.ds('users', "username='ba'"))[0].id
  expect(co('hang', 'Sửa Mì nhật ký')).toMatchObject([{ nguoi: ba, mo_ta: 'Sửa Mì nhật ký: giá bán 5.000đ → 6.000đ, chỗ để trống → Kệ 1' }])
  expect(co('nhap', 'Mì nhật ký')).toMatchObject([{ so: 4 }]); expect(co('ban', hd.ma)).toMatchObject([{ so: 7000, nguoi: ba }]); expect(co('huy', hd.ma)).toHaveLength(1)
  expect((await nhatKy('&loai=huy')).tong).toBe(1); expect((await nhatKy(`&nguoi=${ba}`)).ds.every((x: any) => x.nguoi === ba)).toBe(true)
  for (let i = 0; i < 12; i++) await m.themHang()
  const [t1, t2] = [await nhatKy('&moi=10'), await nhatKy('&moi=10&trang=2')], ca = (await nhatKy('&moi=100')).ds; expect(t1.ds).toHaveLength(10); expect([...t1.ds, ...t2.ds]).toEqual(ca.slice(0, 20)); expect(t1.tong).toBe(ca.length); expect((await nhatKy('&moi=9999')).moi_trang).toBe(100)
  await m.me('PATCH', `/api/collections/san_pham/records/${id}`, { gia_ban: 1, gia_nhap: 5 }); expect((await nhatKy()).ds[0].mo_ta).not.toContain('→ 1đ') // sửa hỏng thì không ghi
})
test('thống kê admin: so kỳ trước, theo giờ, theo người, đơn huỷ', async () => {
  const id = await m.themHang({ nhom: 'Mì' }), ngay = ['2024-03-04', '2024-03-05', '2024-03-05'], hd: string[] = []
  for (const n of ngay) { const { j } = await m.me('POST', '/api/tiem/ban', { khoa: m.khoa(), dong: [{ san_pham: id, so_luong: 1, gia: 5000 }] }); hd.push(j.id); await m.goc('PATCH', `/api/collections/hoa_don/records/${j.id}`, { thoi_gian: n + ' 03:00:00.000Z' }) }
  await m.me('POST', `/api/tiem/huy/${hd[2]}`)
  const { j } = await m.chu('GET', A + 'thong-ke?tu=2024-03-05&den=2024-03-05')
  expect(j).toMatchObject({ doanh_thu: 5000, truoc: { tu: '2024-03-04', den: '2024-03-04', doanh_thu: 5000 }, huy: { so: 1, tien: 5000 }, theo_gio: [{ gio: 10, tien: 5000, so_don: 1 }], theo_nguoi: [{ ten: 'Mẹ', tien: 5000 }], theo_nhom: [{ ten: 'Mì', tien: 5000 }] })
})
test('sao lưu: tạo, tải được, đổi lịch, không xoá bản cuối cùng', async () => {
  const tao = async () => (await m.chu('POST', A + 'sao-luu', {})).j.ten as string, a = await tao()
  const tai = (ten: string) => fetch(m.url + A + 'sao-luu/' + ten, { headers: { authorization: m.tokenChu } }), r = await tai(a); expect(r.status).toBe(200)
  const b = new Uint8Array(await r.arrayBuffer()); expect([b[0], b[1]]).toEqual([0x50, 0x4b]); expect(b.length).toBeGreaterThan(10000)
  expect((await tai('..%2Fdata.db')).status).toBeGreaterThanOrEqual(400); expect((await tai('khong-co.zip')).status).toBe(404)
  const xoa = (ten: string) => m.chu('POST', A + 'sao-luu/xoa', { ten }); expect((await xoa(a)).j.message).toContain('duy nhất')
  await new Promise((x) => setTimeout(x, 1100)); const c = await tao(); expect((await xoa(a)).s).toBe(200)
  expect((await m.chu('POST', A + 'sao-luu/lich', { gio: 25, giu: 5 })).s).toBe(400); expect((await m.chu('POST', A + 'sao-luu/lich', { gio: 3, giu: 20 })).s).toBe(200)
  const h = (await m.chu('GET', A + 'he-thong')).j; expect(h).toMatchObject({ lanh: true, sao_luu: { gio: 3, giu: 20 } }); expect(h.sao_luu.ds.map((x: any) => x.ten)).toEqual([c]); expect(h.sao_luu.ds[0].co).toBeGreaterThan(10000); expect(h.co_du_lieu).toBeGreaterThan(10000); expect(h.bat_dau).toMatch(/^20/)
})
