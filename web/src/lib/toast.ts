import { toast as t } from 'svelte-sonner'
export const toast = {
  thanhCong: (chu: string) => t.success(chu, { duration: 2500 }),
  tin: (chu: string) => t.info(chu, { duration: 3500 }),
  loi: (chu: string) => t.error(chu, { id: chu, duration: Infinity }) // cùng một lỗi chỉ hiện một lần
}
