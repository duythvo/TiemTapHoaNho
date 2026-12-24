// Request đi qua tunnel (Cloudflare, ngrok) không được chạm tới trang quản trị PocketBase.
// Ưu tiên -1014: chạy sau bước nạp token (-1020) để biết có phải superuser không.
routerUse(new Middleware((e) => {
  const h = e.request.header
  if (h.get('CF-Connecting-IP') || h.get('CF-Ray') || h.get('X-Forwarded-For')) {
    const duong = e.request.url.path.toLowerCase()
    if (/^\/+_(\/|$)/.test(duong) || duong.includes('_superusers') || e.hasSuperuserAuth()) {
      throw new NotFoundError()
    }
  }
  return e.next()
}, -1014))
