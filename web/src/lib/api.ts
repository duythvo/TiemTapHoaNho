import PocketBase, { ClientResponseError } from 'pocketbase'
import { mang, phien } from './mang.svelte'

export const pb = new PocketBase(location.origin)
pb.autoCancellation(false)
const QUA_NGROK = /ngrok/.test(location.hostname)

pb.beforeSend = (url, o) => {
  if (QUA_NGROK) o.headers = { ...o.headers, 'ngrok-skip-browser-warning': '1' }
  mang.dangCho++
  return { url, options: o }
}
// Bọc fetch để biết trạng thái mạng thật: navigator.onLine vẫn true khi Wi-Fi có mà internet rớt.
const goc = window.fetch.bind(window)
export async function goiMang(url: RequestInfo | URL, o?: RequestInit, cho = 20000): Promise<Response> {
  const hen = AbortSignal.timeout(cho)
  try {
    const r = await goc(url, { ...o, signal: o?.signal ? AbortSignal.any([o.signal, hen]) : hen })
    // Trang lỗi HTML là của tunnel, không phải của app: coi như mất mạng
    mang.coMang = r.status === 204 || (r.headers.get('content-type') ?? '').includes('json')
    return r
  } catch (e) { mang.coMang = false; throw e } finally { mang.dangCho = Math.max(0, mang.dangCho - 1) }
}

export const laLoiMang = (e: unknown) => !(e instanceof ClientResponseError) || !e.response?.message
export function chuLoi(e: unknown): string {
  if (laLoiMang(e)) return 'Mất mạng, chưa lưu được'
  const x = e as ClientResponseError
  if (x.status === 401) { dangXuat(); return 'Phiên đăng nhập đã hết, đăng nhập lại giúp' }
  if (x.status === 429) return 'Thử quá nhiều lần, chờ một phút rồi thử lại'
  if (x.response?.data?.barcode) return 'Mã vạch này đã có ở hàng khác'
  return x.response?.message || 'Có lỗi, thử lại giúp'
}
export const goi = <T>(d: string, body: object = {}, cho?: number) =>
  pb.send<T>('/api/tiem/' + d, { method: 'POST', body, fetch: (u: RequestInfo | URL, o?: RequestInit) => goiMang(u, o, cho) })
export const mo = { fetch: (u: RequestInfo | URL, o?: RequestInit) => goiMang(u, o) }

/** Khoá chống tạo trùng. Không dùng randomUUID vì hàm đó không có khi mở qua http trong mạng nhà. */
export const taoKhoa = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export async function dangNhap(ten: string, mk: string) {
  await pb.collection('users').authWithPassword(ten.trim().toLowerCase(), mk, mo)
  phien.nguoi = pb.authStore.record
}
export function dangXuat() { pb.authStore.clear(); phien.nguoi = null }
/** Gia hạn token. Chỉ 401 mới đăng xuất; mất mạng hay server lỗi thì giữ nguyên. */
export async function giuDangNhap() {
  if (!pb.authStore.token) return
  try { await pb.collection('users').authRefresh(mo); phien.nguoi = pb.authStore.record } catch (e) {
    if (e instanceof ClientResponseError && e.status === 401) dangXuat()
  }
}
phien.nguoi = pb.authStore.token ? pb.authStore.record : null
