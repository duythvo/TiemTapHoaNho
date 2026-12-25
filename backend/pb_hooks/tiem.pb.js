// Mỗi handler chạy trong ngữ cảnh riêng nên phải require bên trong.
routerAdd('POST', '/api/tiem/nhap', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'nhap'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/kiem-kho', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'kiemKho'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/xu-ly-han', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'xuLyHan'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/ban', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'ban'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/huy/{id}', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'huy'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/import', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'importHang'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/nhom', (e) => require(`${__hooks}/lib/chay.js`)(e, 'nhom', 'luu'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/don-nhap', (e) => require(`${__hooks}/lib/chay.js`)(e, 'don_nhap', 'luu'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/don-nhap/{id}/mo', (e) => require(`${__hooks}/lib/chay.js`)(e, 'don_nhap', 'mo'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/don-nhap/{id}/xoa', (e) => require(`${__hooks}/lib/chay.js`)(e, 'don_nhap', 'xoa'), $apis.requireAuth('users'))

routerAdd('GET', '/api/tiem/thong-ke', (e) => {
  const q = e.requestInfo().query
  return e.json(200, require(`${__hooks}/lib/thong_ke.js`)(q['tu'], q['den']))
}, $apis.requireAuth('users'))

// Sửa thông tin hàng đúng lúc đang có người bán: giữ tồn mới nhất, không ghi đè bằng số cũ.
onRecordUpdateRequest((e) => {
  const goc = e.app
  goc.runInTransaction((tx) => {
    e.app = tx
    const cu = tx.findRecordById('san_pham', e.record.id)
    e.record.set('ton', cu.getFloat('ton'))
    // Chỉ soát khi đổi giá: món cũ lỡ sai giá vẫn thêm ảnh, ẩn, xoá được
    const ban = e.record.getInt('gia_ban'), nhap = e.record.getInt('gia_nhap')
    if (ban !== cu.getInt('gia_ban') || nhap !== cu.getInt('gia_nhap')) require(`${__hooks}/lib/gia.js`)(ban, nhap)
    const nk = require(`${__hooks}/lib/nhat_ky.js`), truoc = nk.chup(cu)
    e.next()
    const doi = nk.soHang(truoc, nk.chup(e.record))
    if (doi) nk.ghi(tx, e.auth, 'hang', doi)
  })
  e.app = goc
}, 'san_pham')
onRecordCreateRequest((e) => {
  const ban = e.record.getInt('gia_ban')
  if (ban) require(`${__hooks}/lib/gia.js`)(ban, e.record.getInt('gia_nhap')) // thiếu giá thì để PocketBase báo
  e.next()
}, 'san_pham')
