/** Máy quét USB/Bluetooth gõ như bàn phím: rất nhanh rồi Enter. */
export function taoBoGom(onMa: (ma: string) => void, nhanh = 60) {
  let gom = '', luc = 0
  return (phim: string, now: number): boolean => {
    if (now - luc > nhanh) gom = ''
    luc = now
    if (phim === 'Enter') {
      const ma = gom; gom = ''
      if (ma.length >= 6) { onMa(ma); return true }
    } else if (phim.length === 1) gom += phim
    return false
  }
}
export function ngheMayQuet(onMa: (ma: string) => void) {
  const gom = taoBoGom(onMa)
  const nghe = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return
    if (gom(e.key, e.timeStamp)) e.preventDefault()
  }
  addEventListener('keydown', nghe)
  return () => removeEventListener('keydown', nghe)
}
