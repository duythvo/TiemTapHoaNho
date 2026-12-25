onBootstrap((e) => { e.next(); $app.store().set('bat_dau', new Date().toISOString()) })
routerAdd('GET', '/api/tiem/admin/thong-ke', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'thongKe'), $apis.requireAuth('users'))
routerAdd('GET', '/api/tiem/admin/nhat-ky', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'nhatKy'), $apis.requireAuth('users'))
routerAdd('GET', '/api/tiem/admin/he-thong', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'heThong'), $apis.requireAuth('users'))
routerAdd('GET', '/api/tiem/admin/tai-khoan', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'dsTaiKhoan'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/admin/tai-khoan', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'themTaiKhoan'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/admin/tai-khoan/{id}', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'suaTaiKhoan'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/admin/sao-luu', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'taoSaoLuu'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/admin/sao-luu/xoa', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'xoaSaoLuu'), $apis.requireAuth('users'))
routerAdd('POST', '/api/tiem/admin/sao-luu/lich', (e) => require(`${__hooks}/lib/admin.js`).chay(e, 'lichSaoLuu'), $apis.requireAuth('users'))
routerAdd('GET', '/api/tiem/admin/sao-luu/{ten}', (e) => require(`${__hooks}/lib/admin.js`).taiSaoLuu(e), $apis.requireAuth('users'))

// --- Nhật ký những việc không để lại dấu ở bảng khác ---
onRecordAuthWithPasswordRequest((e) => {
  e.next()
  if (e.record) require(`${__hooks}/lib/nhat_ky.js`).ghi($app, e.record, 'dang_nhap', 'Đăng nhập')
}, 'users')
onRecordCreateRequest((e) => {
  e.next()
  const nk = require(`${__hooks}/lib/nhat_ky.js`)
  nk.ghi(e.app, e.auth, 'hang', `Thêm ${e.record.getString('ten')}, giá ${nk.tien(e.record.getInt('gia_ban'))}`)
}, 'san_pham')
onRecordCreateRequest((e) => { e.next(); const nk = require(`${__hooks}/lib/nhat_ky.js`); nk.ghi(e.app, e.auth, 'thu_chi', 'Thêm ' + nk.thuChi(e.record)) }, 'thu_chi')
onRecordUpdateRequest((e) => {
  const nk = require(`${__hooks}/lib/nhat_ky.js`), cu = nk.thuChi(e.app.findRecordById('thu_chi', e.record.id))
  e.next()
  const moi = nk.thuChi(e.record)
  nk.ghi(e.app, e.auth, 'thu_chi', cu === moi ? `Sửa ngày của ${moi}` : `Sửa ${cu} → ${moi}`)
}, 'thu_chi')
onRecordDeleteRequest((e) => { const nk = require(`${__hooks}/lib/nhat_ky.js`), cu = nk.thuChi(e.record); e.next(); nk.ghi(e.app, e.auth, 'thu_chi', 'Xoá ' + cu) }, 'thu_chi')
onRecordUpdateRequest((e) => {
  const cu = e.app.findRecordById('cai_dat', e.record.id).getString('so_tk')
  e.next()
  const moi = e.record.getString('so_tk')
  require(`${__hooks}/lib/nhat_ky.js`).ghi(e.app, e.auth, 'cai_dat', cu === moi ? 'Sửa thông tin nhận tiền, ảnh QR' : `Đổi số tài khoản nhận tiền ${cu || 'trống'} → ${moi || 'trống'}`)
}, 'cai_dat')
cronAdd('don_nhat_ky', '30 19 * * *', () => {
  $app.db().newQuery('DELETE FROM nhat_ky WHERE created < {:t}').bind({ t: new Date(Date.now() - 400 * 86400e3).toISOString().replace('T', ' ') }).execute()
})
