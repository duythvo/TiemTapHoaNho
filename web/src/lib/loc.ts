import { conMay, homNay } from './han'
export interface SanPham {
  id: string; ten: string; barcode: string; gia_ban: number; gia_nhap: number; don_vi: string; ton: number; muc_sap_het: number
  da_xoa?: boolean; nhom: string; vi_tri: string; han_dung: string; hinh: string; dang_ban: boolean; updated: string; tim?: string
}
export const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
export const taoTim = (sp: SanPham): SanPham => ({ ...sp, tim: boDau(`${sp.ten} ${sp.nhom} ${sp.barcode}`) })

export function timHang(ds: SanPham[], chu: string): SanPham[] {
  const tu = boDau(chu).split(/\s+/).filter(Boolean)
  if (!tu.length) return ds
  const ca = tu.join(' ')
  const diem = (s: string) => s.startsWith(ca) ? 0 : s.includes(ca) ? 1 : 2
  return ds.filter((x) => tu.every((t) => x.tim!.includes(t))).sort((a, b) => diem(a.tim!) - diem(b.tim!) || a.ten.localeCompare(b.ten, 'vi'))
}
export type Nhanh = 'tat_ca' | 'sap_het' | 'gan_han' | 'dang_an' | 'het_thay'
export type SapXep = 'ten' | 'nhom' | 'gia' | 'nhap' | 'lai' | 'ton' | 'han' | 'moi'
export interface BoLocHang { chu: string; nhanh: Nhanh; nhom: string; sap: SapXep; nguoc?: boolean }
export const LOC_TRONG: BoLocHang = { chu: '', nhanh: 'tat_ca', nhom: '', sap: 'ten' }
export const sapHet = (x: SanPham) => x.dang_ban && x.muc_sap_het > 0 && x.ton <= x.muc_sap_het
export const ganHan = (x: SanPham, nay = homNay()) => x.dang_ban && !!x.han_dung && conMay(x.han_dung, nay) <= 30

export function locHang(ds: SanPham[], l: BoLocHang, nay = homNay()): SanPham[] {
  const kq = timHang(ds.filter((x) =>
    (l.nhanh === 'het_thay' || (l.nhanh === 'dang_an' ? !x.dang_ban : x.dang_ban)) &&
    (l.nhanh !== 'sap_het' || sapHet(x)) && (l.nhanh !== 'gan_han' || ganHan(x, nay)) && (!l.nhom || x.nhom === l.nhom)), l.chu)
  return sapHang(kq, l)
}
export function sapHang(ds: SanPham[], l: Pick<BoLocHang, 'chu' | 'sap' | 'nguoc'>): SanPham[] {
  if (l.sap === 'ten' && !l.nguoc && l.chu.trim()) return ds // đang tìm thì để kết quả sát nhất lên đầu
  const lay: Record<SapXep, (x: SanPham) => string | number> = {
    ten: (x) => x.ten, nhom: (x) => x.nhom, gia: (x) => x.gia_ban, nhap: (x) => x.gia_nhap || '', lai: (x) => (x.gia_nhap ? (x.gia_ban - x.gia_nhap) / x.gia_nhap : ''), ton: (x) => x.ton, han: (x) => x.han_dung, moi: (x) => x.updated
  }
  const g = lay[l.sap], chieu = (l.nguoc ? -1 : 1) * (l.sap === 'moi' ? -1 : 1)
  return [...ds].sort((a, b) => {
    const x = g(a), y = g(b)
    if (x === '' || y === '') { if (x !== y) return x === '' ? 1 : -1 } // chưa ghi thì luôn nằm cuối
    else { const s = typeof x === 'number' ? x - (y as number) : l.sap === 'moi' || l.sap === 'han' ? (x < y ? -1 : x > y ? 1 : 0) : x.localeCompare(y as string, 'vi'); if (s) return s * chieu }
    return a.ten.localeCompare(b.ten, 'vi')
  })
}
/** Gộp phần vừa tải vào bản đang có theo id; món đã xoá thì bỏ ra. */
export function gop(cu: SanPham[], moi: SanPham[]): SanPham[] {
  const m = new Map(cu.map((x) => [x.id, x]))
  for (const x of moi) if (x.da_xoa) m.delete(x.id); else m.set(x.id, taoTim(x))
  return [...m.values()]
}
export const gonTen = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ')
/** Gõ "nước ngọt" khi đã có "Nước ngọt" thì dùng nhóm có sẵn, không đẻ thêm nhóm trùng. */
export const timNhom = (ten: string, ds: string[]) => { const t = gonTen(ten).toLowerCase(); return ds.find((n) => gonTen(n).toLowerCase() === t) }
