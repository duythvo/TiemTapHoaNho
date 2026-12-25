/** Điều kiện tải trang kế theo mốc (thời gian, id): đơn mới chen vào cũng không lặp, không sót. */
import { congNgay } from './han'
export interface LocHoaDon { tu: string; den: string; trangThai: string; nguoi: string; ma: string; thanhToan: string }
type Ghep = (mau: string, o: Record<string, unknown>) => string
const moc = (ngay: string) => new Date(Date.parse(ngay + 'T00:00:00Z') - 7 * 3600e3).toISOString().replace('T', ' ')
export function dieuKien(l: LocHoaDon, cuoi: { thoi_gian: string; id: string } | undefined, ghep: Ghep): string {
  const d: string[] = []
  if (l.ma.trim()) d.push(ghep('(ma ~ {:m} || ten_khach ~ {:m} || hoa_don_chi_tiet_via_hoa_don.ten ?~ {:m})', { m: l.ma.trim() }))
  if (l.tu) d.push(ghep('thoi_gian >= {:a}', { a: moc(l.tu) }))
  if (l.den) d.push(ghep('thoi_gian < {:b}', { b: moc(congNgay(l.den, 1)) }))
  if (l.trangThai) d.push(ghep('trang_thai = {:s}', { s: l.trangThai }))
  if (l.thanhToan) d.push(ghep('thanh_toan = {:p}', { p: l.thanhToan }))
  if (l.nguoi) d.push(ghep('nguoi_ban = {:n}', { n: l.nguoi }))
  if (cuoi) d.push(ghep('(thoi_gian < {:t} || (thoi_gian = {:t} && id < {:i}))', { t: cuoi.thoi_gian, i: cuoi.id }))
  return d.join(' && ')
}
/** Các số trang cần hiện: đầu, cuối, quanh trang đang xem; 0 là dấu ba chấm. */
export function dayTrang(trang: number, tong: number): number[] {
  const kq: number[] = []
  for (let i = 1; i <= tong; i++) {
    if (i === 1 || i === tong || Math.abs(i - trang) <= 1 || tong <= 5) kq.push(i)
    else if (kq.at(-1) !== 0) kq.push(0)
  }
  return kq
}
/** Số dòng mỗi trang của mọi bảng, nhớ theo máy. */
export const CO_DONG = [10, 20, 50, 100]
export const coDong = () => { try { const n = Number(localStorage.getItem('so-dong')); return CO_DONG.includes(n) ? n : 20 } catch { return 20 } }
export const nhoCoDong = (n: number) => { try { localStorage.setItem('so-dong', String(n)) } catch { /* không nhớ cũng không sao */ } }
