import { expect, test } from 'vitest'
import * as X from 'xlsx'
import { docExcel, fileMau, TIEU_DE, xuatExcel } from './excel'
import type { SanPham } from './loc'
const file = (rows: unknown[][]) => { const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(rows), 'a'); return X.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer }
const co = [{ ten: 'Đường cát', barcode: '8934563138165' }] as SanPham[]
test('đọc đúng mã vạch, số, ngày', () => {
  const { dong, loi } = docExcel(file([['DANH SÁCH'], TIEU_DE, ['A', '0123456789', '15.000', '', 'gói', '1,5', '', '', '', '250327'], ['B', 8934563138165, 4500, 3800, 'gói', 3, 2, 'Mì', 'Kệ', 46471], ['Đường Cát', '', 1000, '', 'ký']]), co)
  expect(loi).toEqual([])
  expect(dong[0]).toMatchObject({ dong: 3, barcode: '0123456789', gia_ban: 15000, gia_nhap: null, so_luong: 1.5, han_dung: '2027-03-25', capNhat: false })
  expect(dong[1]).toMatchObject({ barcode: '8934563138165', so_luong: 3, capNhat: true, han_dung: '2027-03-25' })
  expect(dong[2].canhBao).toContain('Trùng tên')
})
test('báo lỗi từng dòng', () => {
  const { dong, loi } = docExcel(file([TIEU_DE, ['A', '8.93E+12', 1000, '', 'gói'], ['', '', 1000, '', 'gói'], ['C', '', 'x', '', 'gói'], ['D', '', 5000, '', ''], ['E', '111', 5000, '', 'g'], ['F', '111', 5000, '', 'g'], ['G', '', 5000, '', 'g', -1], ['H', '', 5000, '', 'g', '', '', '', '', '32/13/27'], ['I', '', 5000, 6000, 'g'], ['K', '', 5, '', 'g']]), [])
  expect(dong.map((d) => d.ten)).toEqual(['E'])
  expect(loi.map((l) => l.dong)).toEqual([2, 3, 4, 5, 7, 8, 9, 10, 11]); expect(loi[0].lyDo).toContain('mã vạch'); expect(loi[4].lyDo).toContain('dòng 6'); expect(loi[7].lyDo).toContain('cao hơn giá nhập'); expect(loi[8].lyDo).toContain('thấp quá')
})
test('file mẫu đọc lại được', () => { const r = docExcel(fileMau(), []); expect(r.loi).toEqual([]); expect(r.dong).toHaveLength(2) })
test('thiếu cột thì báo rõ', () => { expect(() => docExcel(file([['x'], ['y']]), [])).toThrow('Tên hàng') })
test('xuất rồi nhập lại: đúng dữ liệu, không cộng thêm tồn', () => {
  const sp = { ten: '=1+1 Mì', barcode: '0123456789012', gia_ban: 15000, gia_nhap: 0, don_vi: 'gói', ton: 12.5, muc_sap_het: 3, nhom: 'Mì', vi_tri: 'Kệ 1', han_dung: '2029-06-05', dang_ban: false } as SanPham, buf = xuatExcel([sp])
  const ws = X.read(buf).Sheets['Sản phẩm']; expect(ws.A2).toMatchObject({ t: 's', v: '=1+1 Mì' }); expect(ws.A2.f).toBeUndefined(); expect([ws.B2.t, ws.B2.v, ws.F2.v, ws.K2.v]).toEqual(['s', '0123456789012', 12.5, 'Ngừng bán'])
  const { dong, loi } = docExcel(buf, [sp]); expect(loi).toEqual([]); expect(dong[0]).toMatchObject({ barcode: sp.barcode, gia_ban: 15000, gia_nhap: null, so_luong: null, muc_sap_het: 3, nhom: 'Mì', vi_tri: 'Kệ 1', han_dung: '2029-06-05', capNhat: true })
})
