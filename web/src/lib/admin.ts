import { mo, pb } from './api'
import { duong, thay } from './duong.svelte'
import { hienGio, hienNgay, ngayVN } from './han'
import { phien } from './mang.svelte'
import type { TK } from './thong_ke'
import { hienSo, hienTien } from './tien'
export interface TKAdmin extends TK {
  truoc: { tu: string; den: string; doanh_thu: number; so_don: number; lai: number; chi: number }; huy: { so: number; tien: number }
  theo_gio: { gio: number; tien: number; so_don: number }[]; theo_nguoi: { id: string; ten: string; tien: number; so_don: number }[]; theo_nhom: { ten: string; tien: number }[]
}
export interface Viec { loai: string; nguoi: string; luc: string; mo_ta: string; so: number; lien: string }
export interface TaiKhoan { id: string; username: string; name: string; la_admin: boolean; da_khoa: boolean; created: string; gan_nhat: string; so_viec: number }
export interface HeThong {
  bat_dau: string; bay_gio: string; co_du_lieu: number; co_anh: number; lanh: boolean; bang: { ten: string; so: number }[]
  sao_luu: { ds: { ten: string; luc: string; co: number }[]; gio: number | null; giu: number }; loi: { luc: string; viec: string; mo_ta: string; tong: number }[]
}
export const layAdmin = <T>(d: string, query: Record<string, string | number> = {}) => pb.send<T>('/api/tiem/admin/' + d, { query, ...mo })

/** Admin mở trên máy tính thì vào thẳng trang quản trị; trên điện thoại vẫn vào app bán hàng. */
export function vaoAdmin() { if (phien.nguoi?.la_admin && matchMedia('(min-width: 1024px)').matches && duong.tren.i === 0) thay('admin') }

export const lucNao = (t: string) => (t ? `${hienGio(t)} ${hienNgay(ngayVN(t))}` : '')
export const hienCo = (n: number) => (n < 1024 * 1024 ? `${hienSo(Math.max(1, Math.round(n / 1024)))} KB` : `${hienSo(Math.round((n / 1024 / 1024) * 10) / 10)} MB`)
export const LOAI: Record<string, string> = { ban: 'Bán hàng', huy: 'Huỷ đơn', nhap: 'Nhập kho', kiem_kho: 'Kiểm kho', bo_hang: 'Bỏ hàng', tra_hang: 'Trả hàng', import: 'Nhập Excel', hang: 'Sửa hàng', nhom: 'Nhóm hàng', thu_chi: 'Thu chi', cai_dat: 'Ngân hàng', tai_khoan: 'Tài khoản', sao_luu: 'Sao lưu', dang_nhap: 'Đăng nhập' }
export const MAU_LOAI = (l: string) => l === 'ban' ? 'm-don' : l === 'huy' ? 'm-loi' : l === 'thu_chi' ? 'm-thu' : ['tai_khoan', 'dang_nhap'].includes(l) ? 'm-nguoi' : ['cai_dat', 'sao_luu'].includes(l) ? 'm-he' : 'm-hang'
export const NHOM_LOAI = [['', 'Tất cả'], ['ban,huy', 'Đơn hàng'], ['nhap,kiem_kho,bo_hang,tra_hang', 'Kho'], ['hang,nhom,import', 'Hàng hoá'], ['thu_chi', 'Thu chi'], ['cai_dat,tai_khoan,sao_luu', 'Hệ thống'], ['dang_nhap', 'Đăng nhập']] as const
export const chuViec = (v: Viec) => v.loai === 'dang_nhap' ? 'Vào app' : v.loai === 'ban' || v.loai === 'huy' ? `${v.mo_ta} · ${hienTien(v.so)}` : ['nhap', 'kiem_kho', 'bo_hang', 'tra_hang'].includes(v.loai) ? `${v.mo_ta} (${v.loai === 'kiem_kho' ? (v.so ? 'lệch ' : 'khớp') : ''}${v.so || v.loai !== 'kiem_kho' ? (v.so > 0 ? '+' : '') + hienSo(v.so) : ''})` : v.mo_ta

/** Vạch chia trục tiền: số tròn, từ 0 đến phủ được cột cao nhất, 3 đến 5 vạch. */
export function vach(cao: number): number[] {
  if (cao <= 0) return [0]
  const tho = cao / 4, m = 10 ** Math.floor(Math.log10(tho)), buoc = Math.max(1, [1, 2, 5, 10].map((x) => x * m).find((x) => x >= tho)!)
  return Array.from({ length: Math.ceil(cao / buoc) + 1 }, (_, i) => i * buoc)
}
export const tienGon = (n: number) => n >= 1e9 ? hienSo(n / 1e9) + ' tỷ' : n >= 1e6 ? hienSo(n / 1e6) + ' tr' : n >= 1e3 ? hienSo(n / 1e3) + 'k' : String(n)
/** So với kỳ trước, tính theo phần trăm. Kỳ trước bằng 0 hoặc âm thì không so được. */
export const soKy = (nay: number, truoc: number) => (truoc > 0 ? Math.round(((nay - truoc) / truoc) * 100) : null)
