import { afterAll, beforeAll, expect, test } from 'vitest'
import { khoiDong, type MayChu } from './may_chu'
let m: MayChu
beforeAll(async () => { m = await khoiDong() })
afterAll(() => m.dung())
const ban = (dong: object[], o: object = {}) => m.me('POST', '/api/tiem/ban', { khoa: m.khoa(), dong, ...o })

test('server tự tính tiền, tồn được âm', async () => {
  const id = await m.themHang()
  const r = await ban([{ san_pham: id, so_luong: 2.5, gia: 15000 }], { tong_tien: 1 })
  expect(r.j.tong_tien).toBe(37500); expect(r.j.ma).toMatch(/^HD\d{6}-\d{3}$/)
  expect((await m.sp(id)).ton).toBe(-2.5)
  const [ct] = await m.ds('hoa_don_chi_tiet', `hoa_don='${r.j.id}'`)
  expect(ct).toMatchObject({ gia: 15000, so_luong: 2.5, thanh_tien: 37500 })
})
test('bấm đúp 20 lần chỉ ra một đơn', async () => {
  const id = await m.themHang(), khoa = m.khoa()
  const rs = await Promise.all(Array.from({ length: 20 }, () => ban([{ san_pham: id, so_luong: 1, gia: 15000 }], { khoa })))
  expect(new Set(rs.map((r) => r.j.id)).size).toBe(1)
  expect(rs.filter((r) => !r.j.cu)).toHaveLength(1)
  expect((await m.sp(id)).ton).toBe(-1)
})
test('nhiều đơn cùng lúc có mã khác nhau', async () => {
  const id = await m.themHang()
  const rs = await Promise.all(Array.from({ length: 15 }, () => ban([{ san_pham: id, so_luong: 1, gia: 1000 }])))
  expect(new Set(rs.map((r) => r.j.ma)).size).toBe(15)
})
test('dòng lỗi thì cả đơn không lưu', async () => {
  const id = await m.themHang(), truoc = (await m.ds('hoa_don')).length
  const tot = { san_pham: id, so_luong: 1, gia: 1000 }
  for (const dong of [[], [tot, { ...tot, san_pham: 'khongco' }], [tot, { ...tot, so_luong: 0 }], [tot, { ...tot, so_luong: -1 }], [tot, { ...tot, gia: -1 }], [tot, { ...tot, gia: 1.5 }]])
    expect((await ban(dong)).s).toBe(400)
  expect((await m.sp(id)).ton).toBe(0)
  expect(await m.ds('hoa_don')).toHaveLength(truoc)
})
test('huỷ một lần, cộng lại đủ, đơn cũ giữ giá cũ', async () => {
  const id = await m.themHang()
  const { j } = await ban([{ san_pham: id, so_luong: 1, gia: 15000 }, { san_pham: id, so_luong: 2, gia: 0 }])
  expect((await m.sp(id)).ton).toBe(-3)
  await m.me('PATCH', `/api/collections/san_pham/records/${id}`, { gia_ban: 99000, ten: 'Đổi tên' })
  const rs = await Promise.all(Array.from({ length: 5 }, () => m.ba('POST', `/api/tiem/huy/${j.id}`)))
  expect(rs.filter((r) => r.s === 200)).toHaveLength(1)
  expect((await m.sp(id)).ton).toBe(0)
  expect((await m.ds('hoa_don_chi_tiet', `hoa_don='${j.id}'`)).map((x) => x.gia).sort()).toEqual([0, 15000])
  expect((await m.ds('hoa_don_chi_tiet', `hoa_don='${j.id}'`))[0].ten).not.toBe('Đổi tên')
  expect((await m.ds('lich_su_kho', `hoa_don='${j.id}'`)).filter((x) => x.loai === 'huy')).toHaveLength(2)
})
test('đơn nháp dùng chung, chỉ một máy bán được', async () => {
  const id = await m.themHang(), khoa = m.khoa()
  const dong = [{ san_pham: id, ten: 'A', so_luong: 1, gia: 15000 }]
  const luu = (o: object) => m.me('POST', '/api/tiem/don-nhap', { khoa: m.khoa(), ten_goi: 'Cô Ba', dong, them: { giam_gia: 1000 }, ...o })
  await luu({ khoa }); const l = (await luu({ khoa })).j
  expect(await m.ds('don_nhap')).toHaveLength(1)
  const mo = (ai: 'me' | 'ba', b = {}) => m[ai]('POST', `/api/tiem/don-nhap/${l.id}/mo`, b)
  const cung = await Promise.all([mo('me'), mo('ba')])
  expect(cung.map((r) => r.s).sort()).toEqual([200, 409])
  const cu = cung.find((r) => r.s === 200)!.j
  expect(cu.dong).toEqual(dong); expect(cu.them).toEqual({ giam_gia: 1000 })
  expect(cung.find((r) => r.s === 409)!.j.message).toContain('đang mở đơn này')
  const moi = (await mo('ba', { lay_lai: true })).j
  expect((await ban(dong, { don_nhap: { id: cu.id, phien: cu.phien } })).s).toBe(409)
  expect((await luu({ id: cu.id, phien: cu.phien })).s).toBe(409)
  expect((await m.sp(id)).ton).toBe(0)
  expect((await ban([{ ...dong[0], so_luong: 0 }], { don_nhap: { id: moi.id, phien: moi.phien } })).s).toBe(400)
  expect(await m.ds('don_nhap')).toHaveLength(1)
  const lai = (await luu({ id: moi.id, phien: moi.phien })).j
  const cuoi = (await mo('me')).j; expect(cuoi.phien).toBeGreaterThan(lai.phien)
  const k = m.khoa(), hd = await ban(dong, { khoa: k, don_nhap: { id: cuoi.id, phien: cuoi.phien } })
  expect(hd.s).toBe(200)
  expect(await m.ds('don_nhap')).toHaveLength(0)
  expect((await ban(dong, { khoa: k, don_nhap: { id: cuoi.id, phien: cuoi.phien } })).j.id).toBe(hd.j.id)
  expect((await m.sp(id)).ton).toBe(-1)
})
test('giảm giá, tiền khách đưa, chuyển khoản, ghi chú', async () => {
  const id = await m.themHang(), dong = [{ san_pham: id, so_luong: 2, gia: 45000 }]
  const lay = async (o: object) => { const r = await ban(dong, o); return r.s === 200 ? (await m.me('GET', `/api/collections/hoa_don/records/${r.j.id}`)).j : r.s }
  expect(await lay({ giam_gia: 5000, khach_dua: 100000, ten_khach: ' Cô Ba ', ghi_chu: 'mai trả vỏ' })).toMatchObject({ tien_hang: 90000, giam_gia: 5000, tong_tien: 85000, khach_dua: 100000, thanh_toan: 'tien_mat', ten_khach: 'Cô Ba', ghi_chu: 'mai trả vỏ' })
  expect(await lay({ thanh_toan: 'chuyen_khoan', khach_dua: 100000 })).toMatchObject({ tong_tien: 90000, khach_dua: 0, thanh_toan: 'chuyen_khoan' })
  expect(await lay({ giam_gia: 90000 })).toMatchObject({ tong_tien: 0 })
  for (const o of [{ giam_gia: 90001 }, { giam_gia: -1 }, { giam_gia: 1.5 }, { khach_dua: 89999 }, { thanh_toan: 'the' }]) expect(await lay(o)).toBe(400)
})
test('cài đặt nhận tiền: một dòng, phải đăng nhập', async () => {
  const D = '/api/collections/cai_dat/records'
  const [c] = await m.ds('cai_dat')
  expect((await m.me('PATCH', `${D}/${c.id}`, { bin: '970418', so_tk: '1234567890', ten_tk: 'NGUYEN VAN A' })).s).toBe(200)
  expect((await m.me('PATCH', `${D}/${c.id}`, { so_tk: '12 34' })).s).toBe(400)
  expect((await m.me('POST', D, {})).s).toBe(403); expect((await m.me('DELETE', `${D}/${c.id}`)).s).toBe(403)
  expect((await m.khach('GET', D)).j.items).toEqual([]); expect((await m.khach('PATCH', `${D}/${c.id}`, { so_tk: '999999' })).s).toBe(404)
})
test('thống kê theo ngày Việt Nam, bỏ đơn huỷ', async () => {
  const id = await m.themHang()
  const dat = async (thoi_gian: string, gia: number) => {
    const { j } = await ban([{ san_pham: id, so_luong: 1, gia }])
    expect((await m.goc('PATCH', `/api/collections/hoa_don/records/${j.id}`, { thoi_gian })).s).toBe(200)
    return j.id
  }
  await dat('2025-03-10 16:30:00.000Z', 1000) // 23:30 ngày 10
  await dat('2025-03-10 17:30:00.000Z', 2000) // 00:30 ngày 11
  await m.me('POST', `/api/tiem/huy/${await dat('2025-03-10 18:00:00.000Z', 5000)}`)
  const { j } = await m.me('GET', '/api/tiem/thong-ke?tu=2025-03-10&den=2025-03-11')
  expect(j.theo_ngay).toEqual([{ ngay: '2025-03-10', tien: 1000, so_don: 1 }, { ngay: '2025-03-11', tien: 2000, so_don: 1 }])
  expect(j).toMatchObject({ doanh_thu: 3000, so_don: 2 })
  expect(j.ban_chay).toEqual([{ id, ten: expect.any(String), so_luong: 2, tien: 3000 }])
  expect((await m.me('GET', '/api/tiem/thong-ke?tu=2025-03-11&den=2025-03-11')).j.doanh_thu).toBe(2000)
  expect((await m.me('GET', '/api/tiem/thong-ke?tu=x&den=y')).s).toBe(400)
})
test('lãi theo giá nhập lúc bán, thu chi theo ngày', async () => {
  const co = await m.themHang({ gia_nhap: 7000 }), khong = await m.themHang()
  const r = await ban([{ san_pham: co, so_luong: 2, gia: 10000 }, { san_pham: khong, so_luong: 1, gia: 5000 }], { giam_gia: 1000, thanh_toan: 'chuyen_khoan' })
  await m.goc('PATCH', `/api/collections/hoa_don/records/${r.j.id}`, { thoi_gian: '2024-05-10 05:00:00.000Z' })
  await m.me('PATCH', `/api/collections/san_pham/records/${co}`, { gia_nhap: 9000 }) // đổi giá nhập không đổi lãi cũ
  const T = '/api/collections/thu_chi/records', toi = (await m.ds('users', "username='me'"))[0].id, ba = (await m.ds('users', "username='ba'"))[0].id
  const them = (o: object) => m.me('POST', T, { khoa: m.khoa(), loai: 'chi', so_tien: 300, nhom: 'Điện nước', ngay: '2024-05-10', nguoi_tao: toi, ...o })
  const k = m.khoa(), mot = await them({ khoa: k }); expect(mot.s).toBe(200); expect((await them({ khoa: k })).s).toBe(400)
  await them({ loai: 'thu', so_tien: 50 }); await them({ ngay: '2024-05-11', so_tien: 999 })
  for (const o of [{ so_tien: 0 }, { so_tien: -5 }, { loai: 'no' }, { ngay: 'x' }, { nguoi_tao: ba }]) expect((await them(o)).s).toBe(400)
  expect((await m.khach('GET', T)).j.items).toEqual([]); expect((await m.khach('DELETE', `${T}/${mot.j.id}`)).s).toBe(404)
  const xem = async () => (await m.me('GET', '/api/tiem/thong-ke?tu=2024-05-10&den=2024-05-10')).j
  expect(await xem()).toMatchObject({ doanh_thu: 24000, chuyen_khoan: 24000, lai: 5000, chua_gia_von: 5000, thu_khac: 50, chi: 300 })
  expect((await m.ba('PATCH', `${T}/${mot.j.id}`, { so_tien: 400 })).s).toBe(200); expect((await xem()).chi).toBe(400)
  expect((await m.ba('DELETE', `${T}/${mot.j.id}`)).s).toBe(204); expect((await xem()).chi).toBe(0)
})
test('xoá mềm trả lại mã vạch, đơn cũ còn nguyên', async () => {
  const id = await m.themHang({ barcode: '8930000000017' }); await ban([{ san_pham: id, so_luong: 1, gia: 1000 }])
  expect((await m.me('PATCH', `/api/collections/san_pham/records/${id}`, { da_xoa: true, dang_ban: false, barcode: '' })).s).toBe(200)
  await m.themHang({ barcode: '8930000000017' }); expect(await m.ds('hoa_don_chi_tiet', `san_pham='${id}'`)).toHaveLength(1)
})
