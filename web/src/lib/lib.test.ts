import { describe, expect, test, vi } from 'vitest'
import { chuanHoa, taoChongLap } from './barcode'
import { chiaHan, chonHan, docNgay, homNay, ngayVN } from './han'
import { gop, LOC_TRONG, locHang, taoTim, timHang, type SanPham, timNhom } from './loc'
import { taoBoGom } from './may_quet'
import { docSo, docTien, hienTien, menhGia, thanhTien } from './tien'

const sp = (o: Partial<SanPham>): SanPham => taoTim({ id: o.ten ?? 'x', ten: '', barcode: '', gia_ban: 1, gia_nhap: 0, don_vi: 'gói', ton: 0, muc_sap_het: 0, nhom: '', vi_tri: '', han_dung: '', hinh: '', dang_ban: true, updated: '', ...o })

test('tiền và số lượng kiểu Việt', () => {
  expect(hienTien(15000)).toBe('15.000đ'); expect(hienTien(1234567)).toBe('1.234.567đ')
  for (const x of ['15.000', '15,000', '15000đ', ' 15 000 ']) expect(docTien(x)).toBe(15000)
  for (const x of ['', '1.5', 'abc', '-5', '15.00']) expect(docTien(x)).toBeNull()
  expect(docSo('1,5')).toBe(1.5); expect(docSo('0.25')).toBe(0.25); expect(docSo('1,2,3')).toBeNull(); expect(docSo('')).toBeNull()
  expect(thanhTien(15000, 2.5)).toBe(37500)
  expect(menhGia(87000)).toEqual([87000, 90000, 100000, 200000, 500000]); expect(menhGia(0)).toEqual([])
})
test('barcode', () => {
  expect(chuanHoa(' 012345678905')).toBe('0012345678905'); expect(chuanHoa('0893456')).toBe('0893456')
  const m = taoChongLap(1500)
  expect([m('a', 0), m('a', 1000), m('a', 2000), m('b', 2100), m('a', 2200), m('a', 9000)]).toEqual([true, false, false, true, true, true])
})
describe('hạn dùng', () => {
  test('ngày Việt Nam', () => { expect(homNay(Date.parse('2026-12-24T18:00:00Z'))).toBe('2026-12-25'); expect(ngayVN('2026-12-24 16:59:00.000Z')).toBe('2026-12-24') })
  test('gõ tắt', () => {
    for (const x of ['250327', '25/3/27', '25-03-2027', '25032027', '2027-03-25']) expect(docNgay(x)).toBe('2027-03-25')
    for (const x of ['300227', '1', '', '991327']) expect(docNgay(x)).toBeNull()
  })
  test('chọn hạn khi nhập lô mới', () => {
    expect(chonHan('2027-01-01', '2027-06-01', true)).toBe('2027-01-01'); expect(chonHan('2027-01-01', '2027-06-01', false)).toBe('2027-06-01')
    expect(chonHan('2027-01-01', '', false)).toBe('2027-01-01'); expect(chonHan('2027-06-01', '2027-01-01', true)).toBe('2027-01-01')
  })
  test('chia nhóm', () => {
    const kq = chiaHan([{ han_dung: '2026-12-23' }, { han_dung: '2026-12-24' }, { han_dung: '2026-12-31' }, { han_dung: '2027-01-23' }, { han_dung: '2027-02-22' }, { han_dung: '2027-02-23' }, { han_dung: '' }], '2026-12-24')
    expect(kq.map((n) => [n.ten, n.ds.map((x) => x.con)])).toEqual([['Quá hạn', [-1]], ['Trong 7 ngày', [0, 7]], ['Trong 30 ngày', [30]], ['Trong 60 ngày', [60]]])
  })
})
test('tìm không dấu và lọc kết hợp', () => {
  const ds = [sp({ ten: 'Mì Hảo Hảo', nhom: 'Mì', ton: 2, muc_sap_het: 5 }), sp({ ten: 'Đường cát', nhom: 'Gia vị', han_dung: '2026-12-30' }), sp({ ten: 'Mì cũ', nhom: 'Mì', dang_ban: false }), sp({ ten: 'Mì Omachi', nhom: 'Mì', ton: 50, muc_sap_het: 5, gia_ban: 9 })]
  expect(timHang(ds, 'mi hao hao').map((x) => x.ten)).toEqual(['Mì Hảo Hảo']); expect(timHang(ds, 'duong')[0].ten).toBe('Đường cát'); expect(timHang(ds, 'HẢO mì')).toHaveLength(1)
  const l = (o: object) => locHang(ds, { ...LOC_TRONG, ...o }, '2026-12-24').map((x) => x.ten)
  expect(l({ nhom: 'Mì', nhanh: 'sap_het' })).toEqual(['Mì Hảo Hảo']); expect(l({ nhanh: 'gan_han' })).toEqual(['Đường cát'])
  expect(l({ nhanh: 'dang_an' })).toEqual(['Mì cũ']); expect(l({ nhom: 'Mì', sap: 'gia' })).toEqual(['Mì Hảo Hảo', 'Mì Omachi']); expect(l({ chu: 'mi', nhanh: 'gan_han' })).toEqual([])
  const g = gop(ds, [{ ...ds[0], ten: 'Đổi' }]); expect(g).toHaveLength(4); expect(g[0].tim).toContain('doi'); expect(gop(ds, [{ ...ds[0], da_xoa: true }])).toHaveLength(3)
})
test('máy quét bàn phím', () => {
  const f = vi.fn(), g = taoBoGom(f)
  ;[...'8934563138165'].forEach((c, i) => g(c, i * 10)); g('Enter', 135); expect(f).toHaveBeenCalledWith('8934563138165')
  ;[...'12345678'].forEach((c, i) => g(c, 5000 + i * 200)); g('Enter', 7000); expect(f).toHaveBeenCalledTimes(1)
})
test('nhóm trùng tên chỉ khác chữ hoa, khoảng trắng, kiểu gõ dấu', () => {
  expect(timNhom(' nước  NGỌT ', ['Mì', 'Nước ngọt'])).toBe('Nước ngọt'); expect(timNhom('Nước ngọt'.normalize('NFD'), ['Nước ngọt'])).toBe('Nước ngọt'); expect(timNhom('Nuoc ngot', ['Nước ngọt'])).toBeUndefined()
})
