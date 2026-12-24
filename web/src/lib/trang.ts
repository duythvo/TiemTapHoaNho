/** Điều kiện tải trang kế theo mốc (thời gian, id): đơn mới chen vào cũng không lặp, không sót. */
import { congNgay } from './han'
export interface LocHoaDon { tu: string; den: string; trangThai: string; nguoi: string; ma: string }
type Ghep = (mau: string, o: Record<string, unknown>) => string
const moc = (ngay: string) => new Date(Date.parse(ngay + 'T00:00:00Z') - 7 * 3600e3).toISOString().replace('T', ' ')
export function dieuKien(l: LocHoaDon, cuoi: { thoi_gian: string; id: string } | undefined, ghep: Ghep): string {
  const d: string[] = []
  if (l.ma.trim()) d.push(ghep('ma ~ {:m}', { m: l.ma.trim() }))
  if (l.tu) d.push(ghep('thoi_gian >= {:a}', { a: moc(l.tu) }))
  if (l.den) d.push(ghep('thoi_gian < {:b}', { b: moc(congNgay(l.den, 1)) }))
  if (l.trangThai) d.push(ghep('trang_thai = {:s}', { s: l.trangThai }))
  if (l.nguoi) d.push(ghep('nguoi_ban = {:n}', { n: l.nguoi }))
  if (cuoi) d.push(ghep('(thoi_gian < {:t} || (thoi_gian = {:t} && id < {:i}))', { t: cuoi.thoi_gian, i: cuoi.id }))
  return d.join(' && ')
}
