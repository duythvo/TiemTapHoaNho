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
export type Nhanh = 'tat_ca' | 'sap_het' | 'gan_han' | 'dang_an'
export type SapXep = 'ten' | 'gia' | 'ton' | 'moi'
export interface BoLocHang { chu: string; nhanh: Nhanh; nhom: string; sap: SapXep }
export const LOC_TRONG: BoLocHang = { chu: '', nhanh: 'tat_ca', nhom: '', sap: 'ten' }
export const sapHet = (x: SanPham) => x.dang_ban && x.muc_sap_het > 0 && x.ton <= x.muc_sap_het
export const ganHan = (x: SanPham, nay = homNay()) => x.dang_ban && !!x.han_dung && conMay(x.han_dung, nay) <= 30

export function locHang(ds: SanPham[], l: BoLocHang, nay = homNay()): SanPham[] {
  const kq = timHang(ds.filter((x) =>
    (l.nhanh === 'dang_an' ? !x.dang_ban : x.dang_ban) &&
    (l.nhanh !== 'sap_het' || sapHet(x)) && (l.nhanh !== 'gan_han' || ganHan(x, nay)) && (!l.nhom || x.nhom === l.nhom)), l.chu)
  if (l.sap === 'ten' && l.chu.trim()) return kq // đang tìm thì để kết quả sát nhất lên đầu
  const so = { ten: (a: SanPham, b: SanPham) => a.ten.localeCompare(b.ten, 'vi'), gia: (a: SanPham, b: SanPham) => a.gia_ban - b.gia_ban,
    ton: (a: SanPham, b: SanPham) => a.ton - b.ton, moi: (a: SanPham, b: SanPham) => (a.updated < b.updated ? 1 : -1) }[l.sap]
  return [...kq].sort(so)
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
