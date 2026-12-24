// Mỗi handler chạy trong ngữ cảnh riêng nên phải require bên trong.
routerAdd('POST', '/api/tiem/nhap', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'nhap'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/kiem-kho', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'kiemKho'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/xu-ly-han', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'xuLyHan'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/ban', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'ban'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/huy/{id}', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'huy'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/import', (e) => require(`${__hooks}/lib/chay.js`)(e, 'kho', 'importHang'), $apis.requireAuth('users'))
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
    e.record.set('ton', tx.findRecordById('san_pham', e.record.id).getFloat('ton'))
    e.next()
  })
  e.app = goc
}, 'san_pham')
