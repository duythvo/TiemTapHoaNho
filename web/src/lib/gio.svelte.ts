import { goi, laLoiMang, mo, pb, taoKhoa } from './api'
import { hang } from './hang.svelte'
import { khoMay } from './kho_may'
import type { SanPham } from './loc'
import { suKien } from './su_kien.svelte'
import { lamTron, thanhTien } from './tien'

export interface Dong { san_pham: string; ten: string; don_vi: string; gia: number; so_luong: number; gia_cu?: number }
export interface Nhap { id: string; phien: number; ten_goi: string }
interface TrangThai { khoa: string; dong: Dong[]; nhap: Nhap | null; cho: boolean }
export interface KetQuaBan { id: string; ma: string; tong_tien: number; cu: boolean }
const moi = (): TrangThai => ({ khoa: taoKhoa(), dong: [], nhap: null, cho: false })

class Gio {
  t = $state<TrangThai>(moi())
  dangGui = $state(false)
  cuoi = $state('') // món vừa thêm, để hiện to
  tong = $derived(this.t.dong.reduce((s, d) => s + thanhTien(d.gia, d.so_luong), 0))
  /** Đã gửi mà chưa biết server lưu chưa: khoá sửa để gửi lại đúng nội dung cũ. */
  khoaSua = $derived(this.t.cho || this.dangGui)

  async napMay() {
    const b = await khoMay.doc<TrangThai>('gio')
    if (b?.khoa && !this.t.dong.length) this.t = b
  }
  luu() { return khoMay.ghi('gio', $state.snapshot(this.t)) }
  them(sp: SanPham, sl = 1) {
    if (this.khoaSua) return false
    const d = this.t.dong.find((x) => x.san_pham === sp.id)
    if (d) d.so_luong = lamTron(d.so_luong + sl)
    else this.t.dong.unshift({ san_pham: sp.id, ten: sp.ten, don_vi: sp.don_vi, gia: sp.gia_ban, so_luong: sl })
    this.cuoi = sp.id
    this.luu()
    return true
  }
  sua(id: string, o: Partial<Dong>) {
    if (this.khoaSua) return
    const d = this.t.dong.find((x) => x.san_pham === id)
    if (!d) return
    Object.assign(d, o)
    if (d.so_luong <= 0) this.t.dong = this.t.dong.filter((x) => x !== d)
    this.luu()
  }
  lamMoi() { this.t = moi(); this.cuoi = ''; return this.luu() }

  async ban(): Promise<KetQuaBan & { khac: boolean }> {
    this.dangGui = true
    const tong = this.tong
    this.t.cho = true
    await this.luu() // lưu trước khi gửi: app có bị tắt giữa chừng vẫn còn khoá để gửi lại
    try {
      const r = await goi<KetQuaBan>('ban', {
        khoa: this.t.khoa, dong: this.t.dong.map(({ san_pham, so_luong, gia }) => ({ san_pham, so_luong, gia })),
        ...(this.t.nhap ? { don_nhap: { id: this.t.nhap.id, phien: this.t.nhap.phien } } : {})
      })
      await this.lamMoi()
      suKien.hoaDon++
      hang.tai().catch(() => {})
      return { ...r, khac: r.tong_tien !== tong }
    } catch (e) {
      // Server trả lời rõ ràng là từ chối thì chắc chắn chưa lưu, mở khoá cho sửa
      if (!laLoiMang(e)) { this.t.cho = false; await this.luu() }
      throw e
    } finally { this.dangGui = false }
  }
  /** Muốn sửa đơn đang chờ: hỏi server trước. Trả mã hoá đơn nếu thật ra đã lưu. */
  async moKhoa(): Promise<string | null> {
    const r = await pb.collection('hoa_don').getList(1, 1, { filter: pb.filter('khoa = {:k}', { k: this.t.khoa }), skipTotal: true, ...mo })
    if (r.items.length) { await this.lamMoi(); hang.tai().catch(() => {}); return r.items[0].ma }
    this.t.cho = false
    await this.luu()
    return null
  }
  async luuNhap(ten_goi: string) {
    this.dangGui = true
    try {
      const { khoa, nhap } = this.t
      await goi('don-nhap', { khoa, ten_goi, dong: this.t.dong.map(({ gia_cu, ...d }) => d), ...(nhap ? { id: nhap.id, phien: nhap.phien } : {}) })
      await this.lamMoi()
    } finally { this.dangGui = false }
  }
  async moNhap(id: string, lay_lai = false) {
    const r = await goi<Nhap & { dong: Dong[] }>(`don-nhap/${id}/mo`, { lay_lai })
    const dong = r.dong.map((d) => {
      const sp = hang.theoId.get(d.san_pham)
      return sp && sp.gia_ban !== d.gia ? { ...d, gia_cu: sp.gia_ban } : d
    })
    this.t = { khoa: taoKhoa(), dong, nhap: { id: r.id, phien: r.phien, ten_goi: r.ten_goi }, cho: false }
    this.cuoi = ''
    await this.luu()
  }
}
export const gio = new Gio()
