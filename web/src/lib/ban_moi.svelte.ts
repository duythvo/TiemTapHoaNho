// Tự nhận ra bản mới. Ngrok có lúc trả trang cảnh báo thay cho sw.js, service worker không đọc được nên kẹt ở bản cũ.
// Khi đó phải mở một địa chỉ mà service worker không giữ sẵn (/_moi) để người dùng qua trang cảnh báo rồi tải bản mới.
export const DUONG_MOI = '/_moi'
export const banMoi = $state({ ket: false })
export const vuaTaiMoi = location.pathname === DUONG_MOI
if (vuaTaiMoi) history.replaceState(history.state, '', '/' + location.hash)
let dk: ServiceWorkerRegistration | undefined, luc = 0
async function xem() {
  if (!dk || document.hidden || Date.now() - luc < 60000) return
  luc = Date.now()
  try { await dk.update(); banMoi.ket = false; return } catch { /* mất mạng, hoặc bị trang cảnh báo chặn */ }
  try {
    const r = await fetch(DUONG_MOI, { headers: { 'ngrok-skip-browser-warning': '1' }, cache: 'no-store', signal: AbortSignal.timeout(15000) })
    const chu = await r.text(), minh = document.querySelector<HTMLScriptElement>('script[type=module][src]')?.getAttribute('src')
    // Đúng là trang của app mà không dùng file mình đang chạy: có bản mới
    if (r.ok && minh && chu.includes('id="app"')) banMoi.ket = !chu.includes(minh)
  } catch { luc = 0 }
}
export function theoDoiBanMoi(r?: ServiceWorkerRegistration) {
  if (!r || dk) return
  dk = r; xem()
  document.addEventListener('visibilitychange', xem); setInterval(xem, 15 * 60000)
}
