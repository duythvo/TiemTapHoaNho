// Điều hướng bằng hash để nút Back của Android hoạt động.
const doc = () => {
  const [p, q] = location.hash.replace(/^#\/?/, '').split('?')
  return { phan: p.split('/').filter(Boolean).map(decodeURIComponent), hoi: new URLSearchParams(q ?? '') }
}
export const duong = $state(doc())
let trongApp = 0
addEventListener('hashchange', () => Object.assign(duong, doc()))
export const di = (d: string) => { trongApp++; location.hash = '#/' + d }
/** Đổi màn hình mà không để lại dấu trong nút Back. */
export const thay = (d: string) => { history.replaceState(null, '', '#/' + d); Object.assign(duong, doc()) }
export const lui = (ve: string) => { if (trongApp > 0) { trongApp--; history.back() } else thay(ve) }
