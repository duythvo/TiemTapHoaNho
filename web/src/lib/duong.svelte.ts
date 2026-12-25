// Điều hướng bằng hash để nút Back của điện thoại hoạt động.
// Các trang đã đi qua được giữ nguyên bên dưới, nên quay lại còn đúng chỗ đang lướt, bộ lọc và chữ đang gõ.
export interface Trang { id: number; i: number; phan: string[]; hoi: URLSearchParams }
let dem = 0
const doc = (i: number, id = ++dem): Trang => {
  const [p, q] = location.hash.replace(/^#\/?/, '').split('?')
  return { id, i, phan: p.split('/').filter(Boolean).map(decodeURIComponent), hoi: new URLSearchParams(q ?? '') }
}
const viTri = (): number | undefined => history.state?.i
const dau = doc(viTri() ?? 0)
history.replaceState({ i: dau.i }, '')
class Duong {
  ngan = $state.raw<Trang[]>([dau])
  tren = $derived(this.ngan.at(-1)!)
  get phan() { return this.tren.phan }
  get hoi() { return this.tren.hoi }
}
export const duong = new Duong()
const laQuet = (t: Trang) => !!t.phan[1]?.startsWith('quet')

// Trang đang nhập dở: hỏi trước khi rời. `lui` gọi sau khi đã lưu hoặc đã đồng ý bỏ nên đi thẳng.
const giu = new Map<number, (ve: string) => void>()
let choQua = false
export const giuTrang = (id: number, hoi: (ve: string) => void) => { giu.set(id, hoi); return () => { giu.delete(id) } }

addEventListener('popstate', () => {
  let i = viTri()
  const hoi = !choQua && i !== undefined && i < duong.tren.i ? giu.get(duong.tren.id) : undefined
  choQua = false
  if (hoi) { history.go(duong.tren.i - i!); hoi(''); return }
  if (i === undefined) { i = duong.tren.i + 1; history.replaceState({ i }, '') } // đổi địa chỉ bằng tay hoặc bằng link
  const con = duong.ngan.filter((t) => t.i <= i)
  duong.ngan = con.at(-1)?.i === i ? con : [...con, doc(i)] // tải lại app rồi mới Back thì dựng lại trang đó
})
export const di = (d: string) => {
  const i = duong.tren.i + 1
  history.pushState({ i }, '', '#/' + d)
  duong.ngan = [...duong.ngan, doc(i)]
}
/** Đổi màn hình mà không để lại dấu trong nút Back. */
export const thay = (d: string) => {
  const cu = duong.tren
  history.replaceState({ i: cu.i }, '', '#/' + d)
  const moi = doc(cu.i)
  if (laQuet(cu) && laQuet(moi)) moi.id = cu.id // đổi kiểu quét không tắt mở lại camera
  duong.ngan = [...duong.ngan.slice(0, -1), moi]
}
export const lui = (ve: string) => { if (duong.tren.i > 0) { choQua = true; history.back() } else thay(ve) }
/** Nút quay lại do người dùng bấm. */
export const quayLai = (ve: string) => { const hoi = giu.get(duong.tren.id); if (hoi) hoi(ve); else lui(ve) }
