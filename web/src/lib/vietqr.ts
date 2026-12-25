import { boDau } from './loc'
// Nội dung mã VietQR theo chuẩn EMVCo của NAPAS. Tạo ngay trên máy: nhanh, không gửi số tài khoản cho bên thứ ba.
const o = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v
export function crc16(s: string): string {
  let c = 0xffff
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff
  }
  return c.toString(16).toUpperCase().padStart(4, '0')
}
/** Nội dung chuyển khoản: chỉ chữ không dấu, số và khoảng trắng, vì nhiều ngân hàng bỏ ký tự khác. */
export const sachNoiDung = (s: string) => boDau(s).toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/ +/g, ' ').trim().slice(0, 25)
export function noiDungQR(q: { bin: string; soTk: string; tien?: number; noiDung?: string }): string {
  const nd = sachNoiDung(q.noiDung ?? '')
  const s = o('00', '01') + o('01', q.tien ? '12' : '11') +
    o('38', o('00', 'A000000727') + o('01', o('00', q.bin) + o('01', q.soTk)) + o('02', 'QRIBFTTA')) +
    o('53', '704') + (q.tien ? o('54', String(q.tien)) : '') + o('58', 'VN') + (nd ? o('62', o('08', nd)) : '') + '6304'
  return s + crc16(s)
}
