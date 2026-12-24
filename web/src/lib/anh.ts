/** Thu ảnh về cạnh dài 800px trước khi tải lên. */
export async function thuNho(file: Blob, canh = 800): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const ti = Math.min(1, canh / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * ti); c.height = Math.round(img.naturalHeight * ti)
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height)
    x.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((ok, hong) => c.toBlob((b) => (b ? ok(b) : hong(new Error('Không đọc được ảnh'))), 'image/jpeg', 0.8))
  } finally { URL.revokeObjectURL(url) }
}
