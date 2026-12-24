import { mo, pb } from './api'
import { khoMay } from './kho_may'
import { chuanHoa } from './barcode'
import { ganHan, gop, taoTim, timHang, type SanPham } from './loc'

interface BanLuu { ds: SanPham[]; moc: string; luc: number }
class KhoHang {
  ds = $state.raw<SanPham[]>([])
  sanSang = $state(false) // đã có gì đó để hiện
  luc = $state(0) // lần cập nhật gần nhất
  #moc = ''
  #dangChay: Promise<void> | null = null
  theoId = $derived(new Map(this.ds.map((x) => [x.id, x])))
  #theoMa = $derived(new Map(this.ds.filter((x) => x.barcode).map((x) => [x.barcode, x])))
  dangBan = $derived(this.ds.filter((x) => x.dang_ban))
  soGanHan = $derived(this.ds.filter((x) => ganHan(x)).length)
  nhom = $derived([...new Set(this.ds.map((x) => x.nhom).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi')))
  donVi = $derived([...new Set(this.ds.map((x) => x.don_vi).filter(Boolean))])

  async napMay() {
    const b = await khoMay.doc<BanLuu>('hang')
    if (b?.ds?.length && !this.ds.length) { this.ds = b.ds; this.#moc = b.moc; this.luc = b.luc; this.sanSang = true }
  }
  /** Chỉ tải phần mới đổi; `het` thì tải lại toàn bộ. */
  tai(het = false): Promise<void> {
    if (this.#dangChay && !het) return this.#dangChay
    const viec = (this.#dangChay ?? Promise.resolve()).catch(() => {}).then(() => this.#tai(het))
    this.#dangChay = viec
    return viec.finally(() => { if (this.#dangChay === viec) this.#dangChay = null })
  }
  async #tai(het: boolean) {
    const moc = het ? '' : this.#moc
    // Lùi 5 giây để không sót dòng ghi sát mốc
    const tu = moc && new Date(new Date(moc.replace(' ', 'T')).getTime() - 5000).toISOString().replace('T', ' ')
    const moi = await pb.collection('san_pham').getFullList<SanPham>({
      batch: 500, sort: 'id', filter: tu ? pb.filter('updated >= {:tu}', { tu }) : '', fields: '*', ...mo
    })
    this.ds = moc ? (moi.length ? gop(this.ds, moi) : this.ds) : moi.map(taoTim)
    this.luc = Date.now(); this.sanSang = true
    const mocMoi = moi.reduce((m, x) => (x.updated > m ? x.updated : m), moc)
    if (await khoMay.ghi('hang', { ds: this.ds, moc: mocMoi, luc: this.luc })) this.#moc = mocMoi
    else this.#moc = mocMoi // không lưu được vào máy thì mốc chỉ sống trong phiên này
  }
  va(sp: Partial<SanPham> & { id: string }) {
    const cu = this.theoId.get(sp.id)
    this.ds = gop(this.ds, [{ ...(cu ?? {}), ...sp } as SanPham])
  }
  tim(chu: string) { return timHang(this.dangBan, chu) }
  theoBarcode(ma: string) { return this.#theoMa.get(chuanHoa(ma)) }
}
export const hang = new KhoHang()
export const anh = (sp: SanPham, nho = true) => sp.hinh ? `/api/files/san_pham/${sp.id}/${sp.hinh}${nho ? '?thumb=200x200' : ''}` : ''
