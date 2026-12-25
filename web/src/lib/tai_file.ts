/** iPhone mở từ màn hình chính không tải file kiểu thường được nên đưa qua bảng Chia sẻ (Lưu vào Tệp, Zalo…); máy khác thì tải xuống. */
export async function taiFile(buf: ArrayBuffer, ten: string, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  const f = new File([buf], ten, { type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true } catch (e) { if ((e as Error).name === 'AbortError') return false } // không chia sẻ được thì tải thường
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(f); a.download = ten; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  return true
}
