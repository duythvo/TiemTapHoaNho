import { afterAll, beforeAll, expect, test } from 'vitest'
import { khoiDong, type MayChu } from './may_chu'
let m: MayChu
beforeAll(async () => { m = await khoiDong() })
afterAll(() => m.dung())
const SP = '/api/collections/san_pham/records'

test('chưa đăng nhập thì không xem, không ghi được gì', async () => {
  await m.themHang()
  expect((await m.khach('GET', SP)).j.items).toEqual([])
  for (const d of ['nhap', 'kiem-kho', 'xu-ly-han', 'ban', 'huy/x', 'import', 'don-nhap', 'don-nhap/x/mo', 'don-nhap/x/xoa'])
    expect((await m.khach('POST', '/api/tiem/' + d, {})).s, d).toBe(401)
  expect((await m.khach('GET', '/api/tiem/thong-ke?tu=2026-01-01&den=2026-01-02')).s).toBe(401)
})
test('không đổi được tồn trực tiếp, không ghi thẳng vào bảng nghiệp vụ', async () => {
  const id = await m.themHang()
  for (const k of ['ton', 'ton+', 'ton-', '+ton']) {
    await m.me('PATCH', `${SP}/${id}`, { [k]: 50 })
    expect((await m.sp(id)).ton, k).toBe(0)
  }
  expect((await m.me('POST', SP, { ten: 'x', gia_ban: 1000, don_vi: 'x', ton: 5 })).s).toBe(400)
  const r = await m.me('POST', SP, { ten: 'x', gia_ban: 1000, don_vi: 'x', 'ton+': 5 })
  if (r.s === 200) expect(r.j.ton).toBe(0)
  for (const b of ['hoa_don', 'hoa_don_chi_tiet', 'lich_su_kho', 'don_nhap', 'lan_import', 'users'])
    expect((await m.me('POST', `/api/collections/${b}/records`, {})).s, b).toBe(403)
  expect((await m.me('DELETE', `${SP}/${id}`)).s).toBe(403)
})
test('barcode không trùng, không có barcode thì thoải mái', async () => {
  await m.themHang({ barcode: '0893' }); await m.themHang(); await m.themHang()
  expect((await m.me('POST', SP, { ten: 'x', gia_ban: 1000, don_vi: 'x', barcode: '0893' })).s).toBe(400)
  expect((await m.me('POST', SP, { ten: 'x', gia_ban: 1000, don_vi: 'x', han_dung: '12/2026' })).s).toBe(400)
})
test('qua tunnel thì không tới được trang quản trị', async () => {
  for (const h of [{ 'CF-Connecting-IP': '1.2.3.4' }, { 'X-Forwarded-For': '1.2.3.4' }] as Record<string, string>[]) {
    for (const d of ['/_/', '/%5f/', '/x/../_/']) expect((await m.khach('GET', d, undefined, h)).s, d).toBe(404)
    expect((await m.khach('POST', '/api/collections/_superusers/auth-with-password', { identity: 'a', password: 'b' }, h)).s).toBe(404)
    expect((await m.khach('GET', '/api/settings', undefined, { ...h, authorization: m.tokenGoc })).s).toBe(404)
  }
  expect((await m.khach('GET', '/_/')).s).toBe(200)
})
test('dò mật khẩu bị chặn theo từng IP', async () => {
  const thu = async (ip: string) => (await m.khach('POST', '/api/collections/users/auth-with-password', { identity: 'me', password: 'sai' }, { 'CF-Connecting-IP': ip })).s
  for (let i = 0; i < 5; i++) expect(await thu('5.5.5.5')).toBe(400)
  expect(await thu('5.5.5.5')).toBe(429)
  expect(await thu('6.6.6.6')).toBe(400)
})
