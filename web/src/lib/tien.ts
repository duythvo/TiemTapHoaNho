export const hienTien = (n: number) => Math.round(n).toLocaleString('vi-VN').replace(/\u00a0/g, '') + 'đ'
export const hienSo = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 3 })
export const lamTron = (n: number) => Math.round(n * 1000) / 1000
export const thanhTien = (gia: number, sl: number) => Math.round(gia * sl)

/** Số lượng kiểu Việt: "1,5" hay "1.5" đều là 1.5. Không đọc được thì null. */
export function docSo(chu: string | number | null | undefined): number | null {
  const s = String(chu ?? '').trim().replace(/\s/g, '').replace(',', '.')
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null
  return lamTron(Number(s))
}
/** Tiền VND: "15.000", "15,000", "15000đ" đều là 15000. */
export function docTien(chu: string | number | null | undefined): number | null {
  if (typeof chu === 'number') return Number.isInteger(chu) && chu >= 0 ? chu : null
  const s = String(chu ?? '').trim().replace(/\s|đ|₫|vnd/gi, '')
  if (/^\d+$/.test(s) || /^\d{1,3}([.,]\d{3})+$/.test(s)) return Number(s.replace(/[.,]/g, ''))
  return null
}
/** Gợi ý tiền khách đưa: đúng số tiền, rồi các mức làm tròn lên theo tờ tiền. */
export function menhGia(tong: number): number[] {
  if (tong <= 0) return []
  const m = [tong, ...[10000, 20000, 50000, 100000, 200000, 500000].map((x) => Math.ceil(tong / x) * x)]
  return [...new Set(m)].sort((a, b) => a - b).slice(0, 6)
}
