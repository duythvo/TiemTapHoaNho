import { expect, test, vi } from 'vitest'
vi.mock('./api', () => ({ mo: {}, pb: {} })); vi.mock('./duong.svelte', () => ({ duong: {}, thay() {} })); vi.mock('./mang.svelte', () => ({ phien: {} }))
const { chuViec, hienCo, soKy, tienGon, vach } = await import('./admin')
test('vạch trục tròn số và phủ được cột cao nhất', () => {
  expect(vach(0)).toEqual([0]); expect(vach(94000)).toEqual([0, 50000, 100000]); expect(vach(1)).toEqual([0, 1])
  for (const n of [3, 999, 15000, 1234567, 1199999988]) { const v = vach(n); expect(v.at(-1)).toBeGreaterThanOrEqual(n); expect(v.length).toBeLessThanOrEqual(6) }
})
test('so kỳ trước, cỡ file, tiền gọn, chữ nhật ký', () => {
  expect([soKy(150, 100), soKy(50, 100), soKy(5, 0), soKy(5, -3)]).toEqual([50, -50, null, null]); expect([hienCo(200), hienCo(2.5 * 1024 * 1024)]).toEqual(['1 KB', '2,5 MB']); expect([tienGon(1500000), tienGon(20000), tienGon(0)]).toEqual(['1,5 tr', '20k', '0'])
  const v = (loai: string, so: number) => chuViec({ loai, so, mo_ta: 'X', nguoi: '', luc: '', lien: '' }); expect([v('ban', 5000), v('nhap', 4), v('kiem_kho', 0), v('kiem_kho', -2), v('hang', 0)]).toEqual(['X · 5.000đ', 'X (+4)', 'X (khớp)', 'X (lệch -2)', 'X'])
})
