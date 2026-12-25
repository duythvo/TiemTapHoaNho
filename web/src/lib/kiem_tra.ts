/** Chỗ chắc chắn sai thì chặn, chỗ đáng ngờ thì hỏi lại. */
import { conMay } from './han'
import { boDau, type SanPham } from './loc'
import { hienSo, hienTien } from './tien'
export const GIA_THAP = 100
/** Cùng luật với backend/pb_hooks/lib/gia.js */
export function loiGia(ban: number | null, nhap: number | null): { gia_ban?: string; gia_nhap?: string } {
  const l: { gia_ban?: string; gia_nhap?: string } = {}
  const thieu = (n: number) => `Thấp quá, có phải ${hienTien(n * 1000)} không?`
  if (ban && ban < GIA_THAP) l.gia_ban = thieu(ban)
  if (nhap && nhap < GIA_THAP) l.gia_nhap = thieu(nhap)
  if (ban && nhap && !l.gia_ban && !l.gia_nhap && ban <= nhap) l.gia_ban = `Phải cao hơn giá nhập ${hienTien(nhap)}`
  return l
}
/** Số kiểm tra cuối của mã EAN-8 và EAN-13; mã dài khác thì không kiểm được. */
export function maVachDung(ma: string): boolean {
  if (!/^(\d{8}|\d{13})$/.test(ma)) return true
  const s = [...ma].reverse().map(Number)
  return s.reduce((t, x, i) => t + x * (i % 2 ? 3 : 1), 0) % 10 === 0
}
export const nghiGia = (ban: number, nhap: number) => (nhap && ban >= nhap * 5 ? [`Giá bán ${hienTien(ban)} gấp ${hienSo(Math.floor(ban / nhap))} lần giá nhập ${hienTien(nhap)}`] : [])
export const nghiMa = (ma: string) => (maVachDung(ma) ? [] : [`Mã vạch ${ma} có vẻ gõ sai một số`])
export const nghiTen = (ten: string, ds: SanPham[], id: string) => { const t = boDau(ten.trim()); return ds.some((x) => x.id !== id && boDau(x.ten) === t) ? [`Đã có món khác tên "${ten.trim()}"`] : [] }
export const nghiHan = (han: string, nay?: string) => { const c = han ? conMay(han, nay) : 1; return c <= 0 ? ['Hạn dùng đã qua hoặc hết trong hôm nay'] : c > 3650 ? ['Hạn dùng còn hơn 10 năm'] : [] }
export const nghiSo = (n: number, dv: string) => (n >= 1000 ? [`Số lượng ${hienSo(n)} ${dv}, nhiều hơn thường lệ`] : [])
