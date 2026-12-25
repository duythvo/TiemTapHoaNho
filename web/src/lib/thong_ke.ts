import { mo, pb } from './api'
export interface TK {
  doanh_thu: number; so_don: number; chuyen_khoan: number; lai: number; chua_gia_von: number; thu_khac: number; chi: number
  thu_chi: { loai: 'thu' | 'chi'; nhom: string; tien: number }[]
  theo_ngay: { ngay: string; tien: number; so_don: number }[]; theo_thang: { thang: string; tien: number; so_don: number }[]
  ban_chay: { id: string; ten: string; so_luong: number; tien: number }[]
}
export const layThongKe = (tu: string, den: string) => pb.send<TK>('/api/tiem/thong-ke', { query: { tu, den }, ...mo })
