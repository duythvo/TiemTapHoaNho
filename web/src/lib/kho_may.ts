import { del, get, set } from 'idb-keyval'
// IndexedDB có thể không mở được (chế độ ẩn danh): app vẫn chạy bằng dữ liệu từ mạng.
export const khoMay = {
  doc: <T>(k: string) => get<T>(k).catch(() => undefined),
  ghi: (k: string, v: unknown) => set(k, v).then(() => true, () => false),
  xoa: (k: string) => del(k).catch(() => {})
}
