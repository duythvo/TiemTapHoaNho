import { expect, test } from 'vitest'
import { sapHang, taoTim, type SanPham } from './loc'
import { dangLoc, mocGia, locTrong, taoLoc, type LocThem } from './loc_them'
const sp = (o: Partial<SanPham>) => taoTim({ id: o.ten!, ten: '', barcode: '1', gia_ban: 10000, gia_nhap: 0, don_vi: 'gói', ton: 5, muc_sap_het: 0, nhom: '', vi_tri: 'Kệ', han_dung: '', hinh: 'a', dang_ban: true, updated: '1', ...o })
const nay = '2026-12-25', DS = [
  sp({ ten: 'A', nhom: 'Mì', han_dung: '2026-12-24', gia_nhap: 9500, updated: '3' }), sp({ ten: 'B', nhom: 'Sữa', han_dung: nay, gia_nhap: 8000, ton: 0 }), sp({ ten: 'C', nhom: 'Mì', han_dung: '2027-01-01', gia_nhap: 5000, ton: 2, muc_sap_het: 3, gia_ban: 30000 }),
  sp({ ten: 'D', han_dung: '2027-01-24', gia_nhap: 25000, gia_ban: 2000, hinh: '' }), sp({ ten: 'E', han_dung: '2027-02-24', dang_ban: false, updated: '2' }), sp({ ten: 'F', barcode: '', ton: -1 })]
const l = (o: Partial<LocThem>) => DS.filter(taoLoc({ ...locTrong(), ...o }, nay)).map((x) => x.ten).join('')
test('lọc hạn dùng', () => { expect([l({ han: 'qua' }), l({ han: 'd7' }), l({ han: 'd30' }), l({ han: 'd60' }), l({ han: 'xa' }), l({ han: 'khong' })]).toEqual(['A', 'BC', 'BCD', 'BCD', 'E', 'F']); expect(l({ han: 'chon', hanTu: '2027-01-24', hanDen: '2026-12-25' })).toBe('BCD') })
test('lọc nhóm, tồn, giá, lãi, thiếu, tình trạng', () => {
  expect([l({}), l({ nhom: ['Mì', 'Sữa'] }), l({ nhom: [''] }), l({ ton: 'het' }), l({ ton: 'sap' }), l({ ton: 'con' })]).toEqual(['ABCDEF', 'ABC', 'DEF', 'BF', 'C', 'ACDE'])
  expect([l({ giaTu: '10.000' }), l({ giaTu: '30000', giaDen: '10000' }), l({ giaDen: '9000' })]).toEqual(['ABCEF', 'ABCEF', 'D']); expect([l({ lai: 'sai' }), l({ lai: 'thap' }), l({ lai: 'vua' }), l({ lai: 'cao' }), l({ lai: 'chua' })]).toEqual(['D', 'A', 'B', 'C', 'EF'])
  expect([l({ thieu: ['hinh'] }), l({ thieu: ['hinh', 'barcode'] }), l({ trangThai: 'ngung' }), l({ nhom: ['Mì'], han: 'd30', lai: 'cao' })]).toEqual(['D', 'DF', 'E', 'C'])
})
test('mốc thanh kéo giá phủ món đắt nhất', () => { expect(mocGia(62000).at(-1)).toBe(70000); expect(mocGia(0).at(-1)).toBe(10000); expect(mocGia(1e9).at(-1)).toBe(1e7) })
test('nhãn đang lọc bỏ được từng cái', () => { const d = dangLoc({ ...locTrong(), nhom: ['Mì', ''], han: 'd7', giaTu: '5000' }); expect(d.map((x) => x.ten)).toEqual(['Mì', 'Chưa có nhóm', 'Hạn còn trong 7 ngày', 'Từ 5.000đ']); expect(d[0].bo).toEqual({ nhom: [''] }); expect(dangLoc(locTrong('ban'), 'ban')).toEqual([]) })
test('sắp xếp hai chiều, ô trống luôn cuối', () => {
  const s = (sap: any, nguoc = false) => sapHang(DS, { chu: '', sap, nguoc }).map((x) => x.ten).join('')
  expect([s('ten', true), s('han'), s('han', true), s('nhap'), s('nhap', true), s('lai', true), s('ton'), s('moi').slice(0, 2)]).toEqual(['FEDCBA', 'ABCDEF', 'EDCBAF', 'CBADEF', 'DABCEF', 'CBADEF', 'FBCADE', 'AE'])
})
