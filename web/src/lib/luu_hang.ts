import { mo, pb, goiMang } from './api'
import { hang } from './hang.svelte'
import type { SanPham } from './loc'
export async function taiAnh(id: string, tep: Blob) {
  const f = new FormData()
  f.append('hinh', new File([tep], 'hinh.jpg', { type: 'image/jpeg' }))
  hang.va(await pb.collection('san_pham').update<SanPham>(id, f, { fetch: (u: RequestInfo | URL, o?: RequestInit) => goiMang(u, o, 60000) }))
}
export async function luuHang(id: string | undefined, du: object) {
  const r = id ? await pb.collection('san_pham').update<SanPham>(id, du, mo) : await pb.collection('san_pham').create<SanPham>({ ...du, dang_ban: true }, mo)
  hang.va(r)
  return r
}
