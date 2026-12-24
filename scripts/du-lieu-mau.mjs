// Tạo tài khoản và 20 món mẫu vào PocketBase đang chạy ở máy này.
// Mã vạch và ảnh thật từ Open Food Facts (CC BY-SA). Giá, tồn, hạn dùng là SỐ GIẢ để thử.
import { readFileSync, writeFileSync } from 'node:fs'
const U = 'http://127.0.0.1:8090'
const env = Object.fromEntries(readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]))
let token = ''
async function goi(m, d, b) {
  const form = b instanceof FormData
  const r = await fetch(U + d, { method: m, headers: { ...(form ? {} : { 'content-type': 'application/json' }), ...(token ? { authorization: token } : {}) }, body: b && (form ? b : JSON.stringify(b)) })
  const j = await r.json().catch(() => null)
  if (!r.ok) throw Object.assign(new Error(`${m} ${d} ${r.status} ${JSON.stringify(j)}`), { status: r.status })
  return j
}
const vao = async (bang, identity, password) => { token = ''; token = (await goi('POST', `/api/collections/${bang}/auth-with-password`, { identity, password })).token }
const han = (n) => (n == null ? '' : new Date(Date.now() + 7 * 3600e3 + n * 86400e3).toISOString().slice(0, 10))

// mã, tên, giá bán, giá nhập, đơn vị, tồn, báo hết, nhóm, vị trí, hạn (số ngày), ảnh
const HANG = [
  ['8934563635138', 'Mì Hảo Hảo', 4500, 3800, 'gói', 60, 10, 'Mì', 'Kệ 1', 120, 'front_en.3'],
  ['8934563107161', 'Mì Hảo Hảo vị gà 74g', 4500, 3800, 'gói', 45, 10, 'Mì', 'Kệ 1', 95, 'front_en.20'],
  ['8934563136161', 'Mì Lẩu Thái hải sản', 8000, 6800, 'gói', 6, 10, 'Mì', 'Kệ 1', 25, 'front_fr.9'],
  ['8936136161334', 'Mì Omachi', 9000, 7600, 'gói', 38, 10, 'Mì', 'Kệ 1', 150, 'front_en.4'],
  ['8936136163925', 'Chinsu chai 1kg', 48000, 41000, 'chai', 8, 3, 'Gia vị', 'Kệ 2', 300, 'front_en.5'],
  ['8936017360191', 'Tương ớt Chinsu 250g', 14000, 11500, 'chai', 15, 5, 'Gia vị', 'Kệ 2', 6, ''],
  ['8935012423344', 'Bia Saigon Export Premium lon 330ml', 14000, 12000, 'lon', 72, 24, 'Bia, nước ngọt', 'Tủ lạnh', 200, 'front_en.3'],
  ['8935005801111', 'Nước suối La Vie 350ml', 5000, 3500, 'chai', 50, 12, 'Bia, nước ngọt', 'Tủ lạnh', 240, 'front_en.3'],
  ['8934588232114', 'Sting dâu lon 320ml', 11000, 9000, 'lon', 30, 12, 'Bia, nước ngọt', 'Tủ lạnh', 28, 'front_en.32'],
  ['8934680113878', 'Bánh Cosy Marie', 25000, 20500, 'gói', 12, 3, 'Bánh kẹo', 'Kệ 3', 50, 'front_en.3'],
  ['8935024140338', 'Cà phê G7 hoà tan 22 gói', 62000, 54000, 'bịch', 7, 2, 'Cà phê', 'Kệ 3', 180, 'front_en.28'],
  ['8935217400157', 'Sữa TH true MILK có đường 180ml', 9000, 7600, 'hộp', 48, 12, 'Sữa', 'Kệ 4', 3, 'front_en.3'],
  ['8935217400058', 'Sữa TH true MILK không đường 180ml', 9000, 7600, 'hộp', 36, 12, 'Sữa', 'Kệ 4', 75, 'front_en.39'],
  ['8935217400126', 'Sữa TH true MILK có đường hộp 1L', 38000, 33000, 'hộp', 9, 4, 'Sữa', 'Kệ 4', 40, 'front_en.5'],
  ['8934803042276', 'Snack tôm cay đặc biệt Oishi', 6000, 4800, 'gói', 25, 8, 'Bánh kẹo', 'Kệ 3', -4, 'front_en.4'],
  ['8934673573344', 'Sữa Vinamilk 100% có đường 180ml', 8500, 7200, 'hộp', 52, 12, 'Sữa', 'Kệ 4', 85, 'front_en.24'],
  ['8934673607827', 'Sữa chua Vinamilk dâu 100g', 8000, 6500, 'hũ', 16, 8, 'Sữa', 'Tủ lạnh', -1, 'front_en.3'],
  ['8934673613828', 'Sữa chua Vinamilk ít đường 100g', 7500, 6200, 'hũ', 20, 8, 'Sữa', 'Tủ lạnh', 12, 'front_en.3'],
  ['8934673400510', 'Sữa chua uống Probi 65ml', 5500, 4500, 'chai', 40, 10, 'Sữa', 'Tủ lạnh', 0, 'front_en.5'],
  ['8934673701440', 'Nước dừa Vinamilk', 15000, 12000, 'hộp', 10, 4, 'Bia, nước ngọt', 'Tủ lạnh', 58, 'front_en.3']
]
await vao('_superusers', env.PB_EMAIL, env.PB_MATKHAU)
for (const [username, name] of [['me', 'Mẹ'], ['ba', 'Ba'], ['duy', 'Duy']]) {
  const password = env.APP_MATKHAU
  try { await goi('POST', '/api/collections/users/records', { username, name, password, passwordConfirm: password }) } catch (e) { if (e.status !== 400) throw e }
}
await vao('users', 'duy', env.APP_MATKHAU)
const co = new Set((await goi('GET', '/api/collections/san_pham/records?perPage=500&fields=barcode')).items.map((x) => x.barcode))
let them = 0, anhLoi = 0
for (const [barcode, ten, gia_ban, gia_nhap, don_vi, ton, muc_sap_het, nhom, vi_tri, h, a] of HANG) {
  if (co.has(barcode)) continue
  const { id } = await goi('POST', '/api/collections/san_pham/records', { barcode, ten, gia_ban, gia_nhap, don_vi, muc_sap_het, nhom, vi_tri, han_dung: han(h), dang_ban: true })
  await goi('POST', '/api/tiem/nhap', { khoa: 'mau-nhap-' + barcode, san_pham: id, so_luong: ton })
  them++
  if (a) try {
    const r = await fetch(`https://images.openfoodfacts.org/images/products/${barcode.slice(0, 3)}/${barcode.slice(3, 6)}/${barcode.slice(6, 9)}/${barcode.slice(9)}/${a}.400.jpg`, { signal: AbortSignal.timeout(8000) })
    if (!r.ok) throw 0
    const f = new FormData(); f.append('hinh', new File([await r.arrayBuffer()], 'hinh.jpg', { type: 'image/jpeg' }))
    await goi('PATCH', `/api/collections/san_pham/records/${id}`, f)
  } catch { anhLoi++ }
}
console.log(`Đã thêm ${them} món, ${anhLoi} món không tải được ảnh`)

// Trang mã vạch để chĩa điện thoại vào màn hình mà quét
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const DAU = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
const R = L.map((x) => [...x].map((b) => 1 - b).join('')), G = R.map((x) => [...x].reverse().join(''))
const ma13 = (m) => '101' + [...m.slice(1, 7)].map((d, i) => (DAU[m[0]][i] === 'L' ? L : G)[d]).join('') + '01010' + [...m.slice(7)].map((d) => R[d]).join('') + '101'
const svg = (m) => `<svg viewBox="-11 0 117 50" shape-rendering="crispEdges">${[...ma13(m)].map((b, i) => (b === '1' ? `<rect x="${i}" width="1.02" height="50"/>` : '')).join('')}</svg>`
const o = (m, ten, phu, link = true) => `<div class="o"><b>${ten}</b><small>${phu}</small>${svg(m)}<code>${m}</code>${link ? `<p><a target="_blank" href="https://world.openfoodfacts.org/product/${m}">Trang sản phẩm</a> · <a target="_blank" href="https://www.google.com/search?tbm=isch&q=${m}+${encodeURIComponent(ten)}">Tìm ảnh Google</a></p>` : ''}</div>`
writeFileSync('.pb/ma-vach.html', `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Mã vạch để quét thử</title><style>body{font:16px system-ui;margin:24px;background:#eee}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:20px}.o{background:#fff;padding:18px;border-radius:12px}b,small,code{display:block}svg{width:100%;margin:12px 0 4px}code{text-align:center;font-size:18px}</style><h1>Mã vạch để quét thử</h1><p>Chĩa điện thoại vào từng mã, để màn hình sáng. Giá trong app là giá giả.</p><main>${HANG.map((h) => o(h[0], h[1], `${h[2].toLocaleString('vi-VN')}đ / ${h[4]}`)).join('')}${o('8934673100458', 'MÃ LẠ: Vinamilk Green Farm 180ml', 'Chưa có trong app, để thử tạo hàng mới')}</main></html>`)
console.log('Trang mã vạch: .pb/ma-vach.html')
