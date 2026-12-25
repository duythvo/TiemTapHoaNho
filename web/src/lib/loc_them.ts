/** Bộ lọc chi tiết của danh sách hàng. Trong cùng một mục là "hoặc", giữa các mục là "và". */
import { congNgay, hienNgay, homNay } from './han'
import { sapHet, type SanPham } from './loc'
import { docTien, hienTien } from './tien'
export type Han = '' | 'qua' | 'd7' | 'd30' | 'd60' | 'xa' | 'khong' | 'chon'
export type Ton = '' | 'het' | 'sap' | 'con'
export type Lai = '' | 'sai' | 'thap' | 'vua' | 'cao' | 'chua'
export type Thieu = 'hinh' | 'barcode' | 'nhom' | 'vi_tri' | 'han_dung' | 'gia_nhap'
export interface LocThem { trangThai: '' | 'ban' | 'ngung'; nhom: string[]; han: Han; hanTu: string; hanDen: string; ton: Ton; giaTu: string; giaDen: string; lai: Lai; thieu: Thieu[] }
export const locTrong = (trangThai: LocThem['trangThai'] = ''): LocThem => ({ trangThai, nhom: [], han: '', hanTu: homNay(), hanDen: congNgay(homNay(), 30), ton: '', giaTu: '', giaDen: '', lai: '', thieu: [] })
export const TEN = {
  trangThai: { '': 'Tất cả', ban: 'Đang bán', ngung: 'Ngừng bán' },
  han: { '': 'Tất cả', qua: 'Đã quá hạn', d7: 'Còn trong 7 ngày', d30: 'Còn trong 30 ngày', d60: 'Còn trong 60 ngày', xa: 'Còn hơn 60 ngày', khong: 'Chưa ghi hạn', chon: 'Chọn ngày' },
  ton: { '': 'Tất cả', het: 'Hết hàng', sap: 'Sắp hết', con: 'Còn hàng' },
  lai: { '': 'Tất cả', sai: 'Bán không lãi', thap: 'Lãi dưới 10%', vua: 'Lãi 10–25%', cao: 'Lãi trên 25%', chua: 'Chưa ghi giá nhập' },
  thieu: { hinh: 'Ảnh', barcode: 'Mã vạch', nhom: 'Nhóm', vi_tri: 'Chỗ để', han_dung: 'Hạn dùng', gia_nhap: 'Giá nhập' }
} as const
const MOC = [0, 1000, 2000, 5000, 10000, 15000, 20000, 30000, 50000, 70000, 100000, 150000, 200000, 300000, 500000, 1e6, 2e6, 5e6, 1e7]
/** Các mốc của thanh kéo giá: dày ở giá thấp, dừng ở mốc đầu tiên phủ được món đắt nhất. */
export const mocGia = (lonNhat: number) => { const i = MOC.findIndex((m) => m >= Math.max(lonNhat, 10000)); return i < 0 ? MOC : MOC.slice(0, i + 1) }
/** Lãi so với giá nhập, 0.1 là 10%. Chưa ghi giá nhập thì null. */
export const tiLeLai = (x: SanPham) => (x.gia_nhap ? (x.gia_ban - x.gia_nhap) / x.gia_nhap : null)

/** Tính sẵn các mốc một lần rồi mới xét từng món. */
export function taoLoc(l: LocThem, nay = homNay()): (x: SanPham) => boolean {
  const d7 = congNgay(nay, 7), d30 = congNgay(nay, 30), d60 = congNgay(nay, 60)
  const g = [docTien(l.giaTu) ?? 0, l.giaDen.trim() ? (docTien(l.giaDen) ?? Infinity) : Infinity].sort((a, b) => a - b) // gõ ngược thì tự đổi chỗ
  const h = [l.hanTu, l.hanDen].sort()
  const HAN: Record<Han, (s: string) => boolean> = {
    '': () => true, qua: (s) => !!s && s < nay, d7: (s) => s >= nay && s <= d7, d30: (s) => s >= nay && s <= d30, d60: (s) => s >= nay && s <= d60, xa: (s) => s > d60, khong: (s) => !s, chon: (s) => s >= h[0] && s <= h[1]
  }
  const TON: Record<Ton, (x: SanPham) => boolean> = { '': () => true, het: (x) => x.ton <= 0, sap: sapHet, con: (x) => x.ton > 0 }
  const LAI: Record<Lai, (n: number | null) => boolean> = { '': () => true, sai: (n) => n !== null && n <= 0, thap: (n) => n !== null && n > 0 && n < 0.1, vua: (n) => n !== null && n >= 0.1 && n <= 0.25, cao: (n) => n !== null && n > 0.25, chua: (n) => n === null }
  return (x) => (!l.trangThai || x.dang_ban === (l.trangThai === 'ban')) && (!l.nhom.length || l.nhom.includes(x.nhom)) && HAN[l.han](x.han_dung) && TON[l.ton](x) &&
    x.gia_ban >= g[0] && x.gia_ban <= g[1] && LAI[l.lai](tiLeLai(x)) && (!l.thieu.length || l.thieu.some((k) => !x[k]))
}
/** Những gì đang lọc, để hiện thành nhãn bấm vào là bỏ. */
export function dangLoc(l: LocThem, goc: LocThem['trangThai'] = ''): { ten: string; bo: Partial<LocThem> }[] {
  const kq: { ten: string; bo: Partial<LocThem> }[] = [], tu = docTien(l.giaTu), den = docTien(l.giaDen)
  if (l.trangThai !== goc) kq.push({ ten: l.trangThai ? TEN.trangThai[l.trangThai] : 'Cả món ngừng bán', bo: { trangThai: goc } })
  for (const n of l.nhom) kq.push({ ten: n || 'Chưa có nhóm', bo: { nhom: l.nhom.filter((x) => x !== n) } })
  if (l.han) kq.push({ ten: l.han === 'chon' ? `Hạn ${hienNgay(l.hanTu)} – ${hienNgay(l.hanDen)}` : l.han === 'khong' || l.han === 'qua' ? TEN.han[l.han] : `Hạn ${TEN.han[l.han].toLowerCase()}`, bo: { han: '' } })
  if (l.ton) kq.push({ ten: TEN.ton[l.ton], bo: { ton: '' } })
  if (tu || den) kq.push({ ten: tu && den ? `${hienTien(Math.min(tu, den))} – ${hienTien(Math.max(tu, den))}` : tu ? `Từ ${hienTien(tu)}` : `Đến ${hienTien(den!)}`, bo: { giaTu: '', giaDen: '' } })
  if (l.lai) kq.push({ ten: TEN.lai[l.lai], bo: { lai: '' } })
  for (const t of l.thieu) kq.push({ ten: `Thiếu ${TEN.thieu[t].toLowerCase()}`, bo: { thieu: l.thieu.filter((x) => x !== t) } })
  return kq
}
