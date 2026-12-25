import { mo, pb } from './api'
/** Số đơn nháp đang chờ, dùng chung cho Bán hàng và Đơn hàng. */
export const nhap = $state({ so: 0 })
export async function demNhap() {
  try { nhap.so = (await pb.collection('don_nhap').getList(1, 1, { fields: 'id', ...mo })).totalItems } catch { /* giữ số cũ */ }
}
