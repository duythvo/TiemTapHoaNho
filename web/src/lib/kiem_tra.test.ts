import { expect, test } from 'vitest'
import { loiGia, maVachDung, nghiGia, nghiHan, nghiSo } from './kiem_tra'
test('giá', () => {
  expect(loiGia(15000, 12000)).toEqual({}); expect(loiGia(15000, 0)).toEqual({}); expect(loiGia(12000, 12000).gia_ban).toContain('cao hơn'); expect(loiGia(2000, 25000).gia_ban).toBeTruthy()
  expect(loiGia(15, 0).gia_ban).toContain('15.000đ'); expect(loiGia(15000, 12).gia_nhap).toContain('12.000đ')
  expect(nghiGia(150000, 12000)).toHaveLength(1); expect(nghiGia(15000, 12000)).toEqual([]); expect(nghiGia(15000, 0)).toEqual([])
})
test('mã vạch, hạn, số lượng', () => {
  expect(maVachDung('8934563635138')).toBe(true); expect(maVachDung('8934563635139')).toBe(false); expect(maVachDung('96385074')).toBe(true); expect(maVachDung('SP01')).toBe(true); expect(maVachDung('0036000291452')).toBe(true)
  expect(nghiHan('2026-12-25', '2026-12-25')).toHaveLength(1); expect(nghiHan('2027-01-01', '2026-12-25')).toEqual([]); expect(nghiHan('2099-01-01', '2026-12-25')).toHaveLength(1); expect(nghiHan('')).toEqual([])
  expect(nghiSo(1000, 'gói')).toHaveLength(1); expect(nghiSo(999, 'gói')).toEqual([])
})
