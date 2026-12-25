import { mo, pb } from './api'
import { khoMay } from './kho_may'
export interface CaiDat { id: string; bin: string; so_tk: string; ten_tk: string; qr: string }
/** Mở mã QR: `tien` 0 là khách tự nhập số tiền. */
export const qr = $state<{ mo: { tien: number; noiDung: string } | null; cd: CaiDat | null; daTai: boolean }>({ mo: null, cd: null, daTai: false })
export async function taiCaiDat() {
  qr.cd ??= (await khoMay.doc<CaiDat>('cai_dat')) ?? null // có sẵn trong máy thì mất mạng vẫn hiện được mã
  const r = (await pb.collection('cai_dat').getList<CaiDat>(1, 1, mo)).items[0]
  qr.cd = r ?? null; qr.daTai = true
  khoMay.ghi('cai_dat', $state.snapshot(qr.cd))
}
export const hienQR = (tien = 0, noiDung = '') => { qr.mo = { tien, noiDung }; taiCaiDat().catch(() => {}) }
export const anhQR = (c: CaiDat) => (c.qr ? `/api/files/cai_dat/${c.id}/${c.qr}` : '')
