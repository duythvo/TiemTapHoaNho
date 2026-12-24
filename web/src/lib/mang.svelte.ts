import type { RecordModel } from 'pocketbase'
export const mang = $state({ coMang: navigator.onLine, dangCho: 0 })
export const phien = $state<{ nguoi: RecordModel | null }>({ nguoi: null })
addEventListener('offline', () => (mang.coMang = false))
