const NGAY = 86400e3
export const homNay = (now = Date.now()) => new Date(now + 7 * 3600e3).toISOString().slice(0, 10)
export const congNgay = (ngay: string, n: number) => new Date(Date.parse(ngay + 'T00:00:00Z') + n * NGAY).toISOString().slice(0, 10)
export const conMay = (han: string, nay = homNay()) => Math.round((Date.parse(han) - Date.parse(nay)) / NGAY)
export const hienNgay = (d: string) => d ? d.slice(0, 10).split('-').reverse().join('/') : ''
export const hienGio = (utc: string) => {
  const s = new Date(new Date(utc.replace(' ', 'T')).getTime() + 7 * 3600e3).toISOString()
  return s.slice(11, 16)
}
export const ngayVN = (utc: string) => homNay(new Date(utc.replace(' ', 'T')).getTime())
export const chuHan = (con: number) => con < 0 ? `Quá hạn ${-con} ngày` : con === 0 ? 'Hết hạn hôm nay' : `Còn ${con} ngày`

export const NHOM_HAN = [
  { ten: 'Quá hạn', den: -1 }, { ten: 'Trong 7 ngày', den: 7 }, { ten: 'Trong 30 ngày', den: 30 }, { ten: 'Trong 60 ngày', den: 60 }
] as const
export function chiaHan<T extends { han_dung: string }>(ds: T[], nay = homNay()) {
  const nhom = NHOM_HAN.map((n) => ({ ten: n.ten as string, ds: [] as (T & { con: number })[] }))
  for (const sp of ds) {
    if (!sp.han_dung) continue
    const con = conMay(sp.han_dung, nay)
    const i = NHOM_HAN.findIndex((n) => con <= n.den)
    if (i >= 0) nhom[i].ds.push({ ...sp, con })
  }
  for (const n of nhom) n.ds.sort((a, b) => a.con - b.con)
  return nhom.filter((n) => n.ds.length)
}

const hopLe = (nam: number, thang: number, ngay: number) => {
  const s = `${nam}-${String(thang).padStart(2, '0')}-${String(ngay).padStart(2, '0')}`
  const t = Date.parse(s + 'T00:00:00Z')
  return !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s ? s : null
}
/** Gõ tắt như in trên bao bì: 250327, 25/3/27, 25-03-2027. */
export function docNgay(chu: string): string | null {
  const s = chu.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return hopLe(+s.slice(0, 4), +s.slice(5, 7), +s.slice(8))
  const m = s.match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2}|\d{4})$/) ?? s.match(/^(\d{2})(\d{2})(\d{2}|\d{4})$/)
  return m ? hopLe(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]) : null
}
/** Hạn cần lưu khi nhập lô mới. conHangCu: hàng cũ còn trên kệ. */
export function chonHan(cu: string, moi: string, conHangCu: boolean): string {
  if (!moi) return cu
  return cu && conHangCu && cu < moi ? cu : moi
}
