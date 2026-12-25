import { afterAll, beforeAll, expect, test } from 'vitest'
import { khoiDong, type MayChu } from './may_chu'
let m: MayChu
beforeAll(async () => { m = await khoiDong() })
afterAll(() => m.dung())
const khop = async (id: string) => {
  const tong = (await m.ds('lich_su_kho', `san_pham='${id}'`)).reduce((t, x) => t + x.so_luong, 0)
  expect(Math.round(tong * 1000) / 1000).toBe((await m.sp(id)).ton)
}
test('nhập, kiểm, gửi lại, số lẻ', async () => {
  const id = await m.themHang(), k = m.khoa()
  const nhap = (so_luong: unknown, khoa = m.khoa(), them = {}) => m.me('POST', '/api/tiem/nhap', { khoa, san_pham: id, so_luong, ...them })
  await nhap(10, k); await nhap(10, k)
  expect((await nhap(2.5)).j.ton).toBe(12.5)
  expect((await m.me('POST', '/api/tiem/kiem-kho', { khoa: m.khoa(), san_pham: id, dem_duoc: 8 })).j).toEqual({ ton: 8, lech: -4.5 })
  for (const x of [0, -1, '5', null]) expect((await nhap(x)).s).toBe(400)
  await m.me('POST', '/api/tiem/kiem-kho', { khoa: m.khoa(), san_pham: id, dem_duoc: 0 })
  await nhap(0.1); expect((await nhap(0.2)).j.ton).toBe(0.3)
  await khop(id)
})
test('hạn dùng khi nhập, bỏ hàng, trả hàng', async () => {
  const id = await m.themHang()
  const nhap = (o: object) => m.me('POST', '/api/tiem/nhap', { khoa: m.khoa(), san_pham: id, so_luong: 5, ...o })
  expect((await nhap({ han_dung: '2027-01-10' })).j.han_dung).toBe('2027-01-10')
  expect((await nhap({})).j).toEqual({ ton: 10, han_dung: '2027-01-10' })
  expect((await nhap({ han_dung: '2027-02-30' })).s).toBe(400)
  const xl = (o: object) => m.me('POST', '/api/tiem/xu-ly-han', { khoa: m.khoa(), san_pham: id, ...o })
  expect((await xl({ cach: 'bo_hang', so_luong: 3, han_moi: '2027-06-01' })).j).toEqual({ ton: 7, han_dung: '2027-06-01' })
  expect((await xl({ cach: 'tra_hang', so_luong: 0, han_moi: '' })).j).toEqual({ ton: 7, han_dung: '' })
  expect((await xl({ cach: 'vut', so_luong: 1 })).s).toBe(400)
  expect((await m.ds('lich_su_kho', `san_pham='${id}'`)).map((x) => x.loai).sort()).toEqual(['bo_hang', 'nhap', 'nhap', 'tra_hang'])
  await khop(id)
})
test('sửa thông tin trong lúc đang bán không làm sai tồn', async () => {
  const id = await m.themHang()
  await m.me('POST', '/api/tiem/nhap', { khoa: m.khoa(), san_pham: id, so_luong: 100 })
  await Promise.all(Array.from({ length: 40 }, (_, i) => i % 2
    ? m.me('PATCH', `/api/collections/san_pham/records/${id}`, { vi_tri: 'kệ ' + i })
    : m.ba('POST', '/api/tiem/ban', { khoa: m.khoa(), dong: [{ san_pham: id, so_luong: 1, gia: 1 }] })))
  expect((await m.sp(id)).ton).toBe(80)
  await khop(id)
})
test('import: thêm, cập nhật, gửi lại, lỗi thì không lưu gì', async () => {
  const id = await m.themHang({ barcode: '0123456789012', nhom: 'Mì', gia_nhap: 9000 })
  const khoa = m.khoa()
  const dong = [
    { dong: 2, ten: 'Tên mới', barcode: '0123456789012', gia_ban: 20000, don_vi: 'thùng', so_luong: 4, han_dung: '2027-05-01' },
    { dong: 3, ten: 'Trứng gà import', gia_ban: 3500, don_vi: 'quả', so_luong: 30 },
    { dong: 4, ten: 'Đá viên import', gia_ban: 5000, don_vi: 'bịch' }
  ]
  for (let i = 0; i < 2; i++) expect((await m.me('POST', '/api/tiem/import', { khoa, dong })).j).toEqual({ them: 2, cap_nhat: 1 })
  expect(await m.sp(id)).toMatchObject({ ten: 'Tên mới', ton: 4, nhom: 'Mì', gia_nhap: 9000, gia_ban: 20000, barcode: '0123456789012', han_dung: '2027-05-01' })
  expect(await m.ds('san_pham', "ten~'import'")).toHaveLength(2)
  const hong = await m.me('POST', '/api/tiem/import', { khoa: m.khoa(), dong: [{ ten: 'KhongLuu', gia_ban: 1000, don_vi: 'x' }, { dong: 9, ten: 'Lỗi', gia_ban: 0, don_vi: 'x' }] })
  expect(hong.s).toBe(400); expect(hong.j.message).toContain('Dòng 9')
  expect(await m.ds('san_pham', "ten='KhongLuu'")).toHaveLength(0)
  await khop(id)
})
test('giá bán phải cao hơn giá nhập, ở mọi đường ghi', async () => {
  const SP = '/api/collections/san_pham/records', tao = (o: object) => m.me('POST', SP, { ten: 'Giá', gia_ban: 10000, don_vi: 'gói', ...o })
  for (const o of [{ gia_nhap: 10000 }, { gia_nhap: 12000 }, { gia_ban: 15 }, { gia_nhap: 8 }]) expect((await tao(o)).s).toBe(400)
  const r = await tao({ gia_nhap: 9000 }); expect(r.s).toBe(200); const sua = (o: object) => m.me('PATCH', `${SP}/${r.j.id}`, o)
  expect((await sua({ gia_ban: 9000 })).j.message).toMatch('cao hơn giá nhập'); expect((await sua({ gia_nhap: 20000 })).s).toBe(400); expect((await sua({ gia_ban: 30000, gia_nhap: 20000 })).s).toBe(200)
  await m.goc('PATCH', `${SP}/${r.j.id}`, { gia_ban: 30000 }); expect((await sua({ vi_tri: 'Kệ 1' })).s).toBe(200)
  const im = (o: object) => m.me('POST', '/api/tiem/import', { khoa: m.khoa(), dong: [{ dong: 7, ten: 'Giá import', don_vi: 'x', gia_ban: 5000, ...o }] })
  expect((await im({ gia_nhap: 6000 })).j.message).toMatch('Dòng 7'); expect((await im({ gia_nhap: 4000 })).s).toBe(200)
})
test('nhóm hàng: đổi tên, thêm bớt món, xoá nhóm; không đụng món máy khác vừa chuyển', async () => {
  const N = '/api/tiem/nhom', a = await m.themHang({ nhom: "Mì 'gói'" }), b = await m.themHang({ nhom: "Mì 'gói'" }), c = await m.themHang({ nhom: 'Khác' }), nhom = async () => [await m.sp(a), await m.sp(b), await m.sp(c)].map((x) => x.nhom)
  expect((await m.khach('POST', N, { cu: 'Khác', moi: '' })).s).toBe(401)
  for (const o of [{}, { cu: '', moi: '  ' }, { moi: 'x'.repeat(61) }, { cu: 'Khác', moi: '', them: [a] }]) expect((await m.me('POST', N, o)).s).toBe(400)
  for (let i = 0; i < 2; i++) expect((await m.me('POST', N, { cu: "Mì 'gói'", moi: ' Mì   ly ', them: [c], bot: [b] })).s).toBe(200); expect(await nhom()).toEqual(['Mì ly', '', 'Mì ly'])
  const truoc = (await m.sp(b)).updated; expect((await m.me('POST', N, { cu: 'Cũ rồi', moi: 'Cũ rồi', bot: [a] })).j.ds).toEqual([]); expect(await nhom()).toEqual(['Mì ly', '', 'Mì ly'])
  expect((await m.ba('POST', N, { cu: 'Mì ly', moi: '' })).j.ds).toHaveLength(2); expect(await nhom()).toEqual(['', '', '']); expect((await m.sp(b)).updated).toBe(truoc)
})
