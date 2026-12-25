const { khoang, lay } = require(`${__hooks}/lib/sql.js`)
const nk = require(`${__hooks}/lib/nhat_ky.js`)
const loi = (chu) => { throw new BadRequestError(chu) }
const chu = (v) => String(v == null ? '' : v).normalize('NFC').trim()
const KHO = "SELECT l.loai AS loai, l.nguoi_lam AS nguoi, l.thoi_gian AS luc, s.ten AS mo_ta, l.so_luong AS so, 'hang/ct/' || s.id AS lien FROM lich_su_kho l JOIN san_pham s ON s.id = l.san_pham WHERE l.loai NOT IN ('ban', 'huy')"
const VIEC = `SELECT 'ban' AS loai, nguoi_ban AS nguoi, thoi_gian AS luc, ma AS mo_ta, tong_tien AS so, 'hoa-don/' || id AS lien FROM hoa_don
  UNION ALL SELECT 'huy', MAX(l.nguoi_lam), MAX(l.thoi_gian), h.ma, h.tong_tien, 'hoa-don/' || h.id FROM lich_su_kho l JOIN hoa_don h ON h.id = l.hoa_don WHERE l.loai = 'huy' GROUP BY h.id
  UNION ALL ${KHO}
  UNION ALL SELECT 'import', nguoi_lam, created, 'Thêm ' || them || ' món, cập nhật ' || cap_nhat || ' món', 0, '' FROM lan_import
  UNION ALL SELECT loai, nguoi, created, mo_ta, 0, '' FROM nhat_ky`

const voiKho = (lam) => { const fs = $app.newBackupsFilesystem(); try { return lam(fs) } finally { fs.close() } }
const dsSaoLuu = () => voiKho((fs) => JSON.parse(JSON.stringify(fs.list('').filter((x) => !x.isDir).map((x) => ({ ten: x.key, luc: x.modTime, co: x.size })))))
  .sort((a, b) => (a.luc < b.luc ? 1 : -1))
const canTen = (ten) => { if (!/^[a-z0-9_@.-]+\.zip$/i.test(ten) || ten.includes('..')) loi('Tên bản sao lưu không hợp lệ'); return ten }
const canMk = (mk, admin) => {
  const n = admin ? 10 : 8
  if (typeof mk !== 'string' || mk.length < n) loi(`Mật khẩu ${admin ? 'của admin ' : ''}phải từ ${n} ký tự`)
  if (mk.length > 70) loi('Mật khẩu dài quá')
  if (admin && /^\d+$/.test(mk)) loi('Mật khẩu của admin phải có cả chữ, không chỉ số')
  return mk
}
const hienTk = (r) => ({ id: r.id, username: r.getString('username'), name: r.getString('name'), la_admin: r.getBool('la_admin'), da_khoa: r.getBool('da_khoa'), created: r.getString('created') })

const VIEC_ADMIN = {
  thongKe(e, q) {
    const tk = require(`${__hooks}/lib/thong_ke.js`), k = khoang(q['tu'], q['den'])
    const so = Math.round((Date.parse(q['den']) - Date.parse(q['tu'])) / 86400e3) + 1
    const lui = (d) => new Date(Date.parse(q['tu']) - d * 86400e3).toISOString().slice(0, 10)
    const t = tk(lui(so), lui(1))
    const O = "FROM hoa_don h WHERE h.trang_thai = 'hoan_tat' AND h.thoi_gian >= {:a} AND h.thoi_gian < {:b}"
    return Object.assign(tk(q['tu'], q['den'], 200), {
      truoc: { tu: lui(so), den: lui(1), doanh_thu: t.doanh_thu, so_don: t.so_don, lai: t.lai, chi: t.chi },
      huy: lay("SELECT COUNT(*) AS so, COALESCE(SUM(tong_tien), 0) AS tien FROM hoa_don WHERE trang_thai = 'da_huy' AND thoi_gian >= {:a} AND thoi_gian < {:b}", { so: 0, tien: 0 }, k)[0],
      theo_gio: lay(`SELECT CAST(strftime('%H', h.thoi_gian, '+7 hours') AS INTEGER) AS gio, SUM(h.tong_tien) AS tien, COUNT(*) AS so_don ${O} GROUP BY 1 ORDER BY 1`, { gio: 0, tien: 0, so_don: 0 }, k),
      theo_nguoi: lay(`SELECT h.nguoi_ban AS id, COALESCE((SELECT name FROM users WHERE id = h.nguoi_ban), '') AS ten, SUM(h.tong_tien) AS tien, COUNT(*) AS so_don ${O} GROUP BY h.nguoi_ban ORDER BY tien DESC`, { id: '', ten: '', tien: 0, so_don: 0 }, k),
      theo_nhom: lay(`SELECT s.nhom AS ten, SUM(c.thanh_tien) AS tien FROM hoa_don h JOIN hoa_don_chi_tiet c ON c.hoa_don = h.id JOIN san_pham s ON s.id = c.san_pham
        WHERE h.trang_thai = 'hoan_tat' AND h.thoi_gian >= {:a} AND h.thoi_gian < {:b} GROUP BY s.nhom ORDER BY tien DESC`, { ten: '', tien: 0 }, k)
    })
  },
  nhatKy(e, q) {
    const k = khoang(q['tu'], q['den']), trang = Math.max(1, parseInt(q['trang'], 10) || 1), MOI = Math.min(100, Math.max(10, parseInt(q['moi'], 10) || 50))
    const loai = String(q['loai'] || '').split(',').filter((x) => /^[a-z_]+$/.test(x)), nguoi = String(q['nguoi'] || '')
    const dk = `FROM (${VIEC}) WHERE luc >= {:a} AND luc < {:b}${loai.length ? ` AND loai IN ('${loai.join("','")}')` : ''}${nguoi ? ' AND nguoi = {:nguoi}' : ''}`
    const ts = Object.assign(nguoi ? { nguoi } : {}, k)
    return {
      ds: lay(`SELECT loai, nguoi, luc, mo_ta, so, lien ${dk} ORDER BY luc DESC, lien LIMIT ${MOI} OFFSET ${(trang - 1) * MOI}`, { loai: '', nguoi: '', luc: '', mo_ta: '', so: -0, lien: '' }, ts),
      tong: lay(`SELECT COUNT(*) AS n ${dk}`, { n: 0 }, ts)[0].n, moi_trang: MOI
    }
  },
  dsTaiKhoan() {
    const cuoi = {}
    for (const x of lay(`SELECT nguoi, MAX(luc) AS luc, COUNT(*) AS so FROM (${VIEC}) WHERE nguoi != '' GROUP BY nguoi`, { nguoi: '', luc: '', so: 0 })) cuoi[x.nguoi] = x
    return { ds: $app.findRecordsByFilter('users', "id != ''", 'created', 0, 0).map((r) => Object.assign(hienTk(r), { gan_nhat: (cuoi[r.id] || {}).luc || '', so_viec: (cuoi[r.id] || {}).so || 0 })) }
  },
  themTaiKhoan(e, _q, b) {
    const username = chu(b.username).toLowerCase(), name = chu(b.name), admin = b.la_admin === true
    if (!/^[a-z0-9_]{2,30}$/.test(username)) loi('Tên đăng nhập chỉ gồm chữ thường không dấu, số, từ 2 đến 30 ký tự')
    if (!name || [...name].length > 50) loi('Cần có tên người dùng, tối đa 50 ký tự')
    canMk(b.mat_khau, admin)
    let r
    $app.runInTransaction((tx) => {
      if (tx.countRecords('users', $dbx.hashExp({ username }))) loi(`Đã có tài khoản ${username}`)
      r = new Record(tx.findCollectionByNameOrId('users'))
      r.set('username', username); r.set('name', name); r.set('la_admin', admin); r.setPassword(b.mat_khau)
      tx.save(r)
      nk.ghi(tx, e.auth, 'tai_khoan', `Thêm tài khoản ${username} (${name})${admin ? ', quyền admin' : ''}`)
    })
    return hienTk(r)
  },
  suaTaiKhoan(e, _q, b) {
    const id = e.request.pathValue('id')
    let r
    $app.runInTransaction((tx) => {
      try { r = tx.findRecordById('users', id) } catch (_) { throw new NotFoundError('Không tìm thấy tài khoản này') }
      const viec = [], minh = id === e.auth.id
      if (b.name !== undefined) { const n = chu(b.name); if (!n || [...n].length > 50) loi('Cần có tên người dùng, tối đa 50 ký tự'); if (n !== r.getString('name')) { viec.push(`đổi tên thành ${n}`); r.set('name', n) } }
      // Không tự khoá, tự bỏ quyền: lúc nào cũng còn ít nhất một admin vào được
      if (typeof b.la_admin === 'boolean' && b.la_admin !== r.getBool('la_admin')) {
        if (minh) loi('Không tự bỏ quyền admin của mình được')
        if (b.la_admin && !b.mat_khau) loi('Lên quyền admin thì phải đặt mật khẩu mới, từ 10 ký tự')
        r.set('la_admin', b.la_admin); viec.push(b.la_admin ? 'cho quyền admin' : 'bỏ quyền admin')
      }
      if (typeof b.da_khoa === 'boolean' && b.da_khoa !== r.getBool('da_khoa')) {
        if (minh) loi('Không tự khoá tài khoản của mình được')
        r.set('da_khoa', b.da_khoa); if (b.da_khoa) r.refreshTokenKey() // các máy đang mở bị đăng xuất
        viec.push(b.da_khoa ? 'khoá' : 'mở khoá')
      }
      if (b.mat_khau) { r.setPassword(canMk(b.mat_khau, r.getBool('la_admin'))); viec.push('đổi mật khẩu') }
      if (b.dang_xuat === true) { r.refreshTokenKey(); viec.push('đăng xuất mọi máy') }
      if (!viec.length) return
      tx.save(r)
      nk.ghi(tx, e.auth, 'tai_khoan', `Tài khoản ${r.getString('username')}: ${viec.join(', ')}`)
    })
    return hienTk(r)
  },
  heThong() {
    const s = $app.settings(), m = /^0 (\d+) \* \* \*$/.exec(s.backups.cron)
    const bang = { san_pham: 'Sản phẩm', hoa_don: 'Đơn hàng', hoa_don_chi_tiet: 'Dòng trong đơn', lich_su_kho: 'Lịch sử kho', thu_chi: 'Thu chi', don_nhap: 'Đơn nháp', nhat_ky: 'Nhật ký' }
    const fs = $app.newFilesystem(); let anh = 0
    try { for (const x of fs.list('')) anh += x.size } finally { fs.close() }
    return {
      bat_dau: $app.store().get('bat_dau') || '', bay_gio: new Date().toISOString(),
      co_du_lieu: lay('SELECT p.page_count * s.page_size AS n FROM pragma_page_count() p, pragma_page_size() s', { n: 0 })[0].n, co_anh: anh,
      lanh: lay('SELECT quick_check AS k FROM pragma_quick_check LIMIT 1', { k: '' })[0].k === 'ok',
      bang: Object.keys(bang).map((k) => ({ ten: bang[k], so: lay(`SELECT COUNT(*) AS n FROM ${k}`, { n: 0 })[0].n })),
      sao_luu: { ds: dsSaoLuu(), gio: m ? (+m[1] + 7) % 24 : null, giu: s.backups.cronMaxKeep },
      // Lỗi máy chủ trong 7 ngày; 4xx là do người dùng bấm sai nên không tính
      loi: lay(`SELECT created AS luc, COALESCE(json_extract(data, '$.method'), '') || ' ' || COALESCE(json_extract(data, '$.url'), message) AS viec, COALESCE(json_extract(data, '$.error'), message) AS mo_ta, COUNT(*) OVER () AS tong
        FROM _logs WHERE level >= 8 AND COALESCE(json_extract(data, '$.status'), 0) NOT BETWEEN 400 AND 499 AND created >= {:t} ORDER BY created DESC LIMIT 200`, { luc: '', viec: '', mo_ta: '', tong: 0 }, { t: new Date(Date.now() - 7 * 86400e3).toISOString().replace('T', ' ') }, $app.auxDB())
    }
  },
  taoSaoLuu(e) {
    const ten = `tay-${new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}.zip`
    $app.createBackup(ten)
    nk.ghi($app, e.auth, 'sao_luu', `Tạo bản sao lưu ${ten}`)
    return { ten }
  },
  xoaSaoLuu(e, _q, b) {
    const ten = canTen(String(b.ten || '')), ds = dsSaoLuu()
    if (!ds.some((x) => x.ten === ten)) throw new NotFoundError('Không có bản sao lưu này')
    if (ds.length === 1) loi('Đây là bản sao lưu duy nhất, tạo bản mới rồi hãy xoá')
    voiKho((fs) => fs.delete(ten))
    nk.ghi($app, e.auth, 'sao_luu', `Xoá bản sao lưu ${ten}`)
    return {}
  },
  lichSaoLuu(e, _q, b) {
    const nguyen = (n, a, z) => Number.isInteger(n) && n >= a && n <= z
    if (!nguyen(b.gio, 0, 23) || !nguyen(b.giu, 3, 60)) loi('Giờ từ 0 đến 23, giữ từ 3 đến 60 bản')
    const s = $app.settings()
    s.backups.cron = `0 ${(b.gio + 17) % 24} * * *`; s.backups.cronMaxKeep = b.giu
    $app.save(s)
    nk.ghi($app, e.auth, 'sao_luu', `Sao lưu tự động lúc ${b.gio} giờ, giữ ${b.giu} bản`)
    return {}
  }
}
const canAdmin = (e) => { if (!e.auth.getBool('la_admin')) throw new ForbiddenError('Chỉ admin mới dùng được phần này') }
module.exports = {
  chay(e, ham) {
    canAdmin(e)
    const t = e.requestInfo()
    return e.json(200, VIEC_ADMIN[ham](e, t.query, JSON.parse(JSON.stringify(t.body || {}))))
  },
  taiSaoLuu(e) {
    canAdmin(e)
    const ten = canTen(e.request.pathValue('ten'))
    if (!dsSaoLuu().some((x) => x.ten === ten)) throw new NotFoundError('Không có bản sao lưu này')
    nk.ghi($app, e.auth, 'sao_luu', `Tải về bản sao lưu ${ten}`)
    voiKho((fs) => fs.serve(e.response, e.request, ten, ten))
  }
}
