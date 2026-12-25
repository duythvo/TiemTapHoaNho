import { expect, test } from 'vitest'
import { dieuKien, dayTrang } from './trang'
const ghep = (m: string, o: Record<string, unknown>) => m.replace(/\{:(\w+)\}/g, (_, k) => `'${o[k]}'`)
const trong = { tu: '', den: '', trangThai: '', nguoi: '', ma: '', thanhToan: '' }
test('lọc theo ngày VN và mốc trang', () => {
  expect(dieuKien(trong, undefined, ghep)).toBe('')
  expect(dieuKien({ ...trong, tu: '2026-12-24', den: '2026-12-24' }, undefined, ghep)).toBe("thoi_gian >= '2026-12-23 17:00:00.000Z' && thoi_gian < '2026-12-24 17:00:00.000Z'")
  expect(dieuKien({ ...trong, trangThai: 'da_huy' }, { thoi_gian: 'T', id: 'I' }, ghep)).toBe("trang_thai = 'da_huy' && (thoi_gian < 'T' || (thoi_gian = 'T' && id < 'I'))")
})
test('dãy số trang', () => { expect(dayTrang(1, 1)).toEqual([1]); expect(dayTrang(3, 5)).toEqual([1, 2, 3, 4, 5]); expect(dayTrang(1, 9)).toEqual([1, 2, 0, 9]); expect(dayTrang(5, 9)).toEqual([1, 0, 4, 5, 6, 0, 9]) })
