/** Một mã luôn ra một dạng: UPC-A 12 số thành EAN-13 bằng số 0 đầu (iPhone và Android đọc khác nhau). */
export function chuanHoa(ma: string): string {
  const s = ma.replace(/\s/g, '')
  return /^\d{12}$/.test(s) ? '0' + s : s
}
/** Bỏ qua cùng một mã đọc lặp lại trong thời gian ngắn. */
export function taoChongLap(ms = 1500) {
  let cuoi = '', luc = 0
  return (ma: string, now = Date.now()) => {
    const lap = ma === cuoi && now - luc < ms
    cuoi = ma; luc = now
    return !lap
  }
}
