import { expect, test } from 'vitest'
import { dieuKien } from './trang'
const ghep = (m: string, o: Record<string, unknown>) => m.replace(/\{:(\w+)\}/g, (_, k) => `'${o[k]}'`)
const trong = { tu: '', den: '', trangThai: '', nguoi: '', ma: '', thanhToan: '' }
test('lọc theo ngày VN và mốc trang', () => {
  expect(dieuKien(trong, undefined, ghep)).toBe('')
  expect(dieuKien({ ...trong, tu: '2026-12-24', den: '2026-12-24' }, undefined, ghep)).toBe("thoi_gian >= '2026-12-23 17:00:00.000Z' && thoi_gian < '2026-12-24 17:00:00.000Z'")
  expect(dieuKien({ ...trong, trangThai: 'da_huy' }, { thoi_gian: 'T', id: 'I' }, ghep)).toBe("trang_thai = 'da_huy' && (thoi_gian < 'T' || (thoi_gian = 'T' && id < 'I'))")
})
