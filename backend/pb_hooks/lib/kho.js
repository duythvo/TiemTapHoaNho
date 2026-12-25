const lamTron = (n) => Math.round(n * 1000) / 1000
const loi = (chu) => { throw new BadRequestError(chu) }
const tim = (tx, bang, cot, giaTri) => {
  try { return tx.findFirstRecordByData(bang, cot, giaTri) } catch (_) { return null }
}
const laySanPham = (tx, id) => {
  try { return tx.findRecordById('san_pham', String(id || '')) } catch (_) { loi('Không tìm thấy hàng này') }
}
const canKhoa = (b) => {
  if (typeof b.khoa !== 'string' || b.khoa.length < 8 || b.khoa.length > 80) loi('Thiếu khoá chống trùng')
  return b.khoa
}
const canSo = (n, chu) => {
  if (typeof n !== 'number' || !isFinite(n) || Math.abs(n) > 1e7) loi(chu || 'Số lượng không hợp lệ')
  return lamTron(n)
}
const canTien = (n, chu) => {
  if (typeof n !== 'number' || Math.floor(n) !== n || n < 0 || n > 1e10) loi(chu || 'Giá không hợp lệ')
  return n
}
const canHan = (h) => {
  if (h === undefined || h === null || h === '') return ''
  const d = /^\d{4}-\d{2}-\d{2}$/.test(h) ? new Date(h + 'T00:00:00Z') : null
  if (!d || isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== h) loi('Hạn dùng không hợp lệ')
  return h
}
const bayGio = () => new Date().toISOString().replace('T', ' ')

// Chỗ duy nhất được đổi `ton`. Luôn ghi lịch sử kèm theo.
function doiTon(tx, sp, { loai, soLuong, nguoi, hoaDon, khoa }) {
  sp.set('ton', lamTron(sp.getFloat('ton') + soLuong))
  tx.save(sp)
  const ls = new Record(tx.findCollectionByNameOrId('lich_su_kho'))
  ls.set('san_pham', sp.id)
  ls.set('loai', loai)
  ls.set('so_luong', soLuong)
  ls.set('thoi_gian', bayGio())
  ls.set('nguoi_lam', nguoi)
  if (hoaDon) ls.set('hoa_don', hoaDon)
  if (khoa) ls.set('khoa', khoa)
  tx.save(ls)
}
const ketQua = (sp) => ({ ton: sp.getFloat('ton'), han_dung: sp.getString('han_dung') })

function nhap(tx, nguoi, b) {
  const khoa = canKhoa(b)
  const sp = laySanPham(tx, b.san_pham)
  if (tim(tx, 'lich_su_kho', 'khoa', khoa)) return ketQua(sp)
  const sl = canSo(b.so_luong)
  if (sl <= 0) loi('Số lượng nhập phải lớn hơn 0')
  if (b.han_dung) sp.set('han_dung', canHan(b.han_dung))
  doiTon(tx, sp, { loai: 'nhap', soLuong: sl, nguoi, khoa })
  return ketQua(sp)
}

function kiemKho(tx, nguoi, b) {
  const khoa = canKhoa(b)
  const sp = laySanPham(tx, b.san_pham)
  const cu = tim(tx, 'lich_su_kho', 'khoa', khoa)
  if (cu) return { ton: sp.getFloat('ton'), lech: cu.getFloat('so_luong') }
  const dem = canSo(b.dem_duoc)
  if (dem < 0) loi('Số đếm được không thể âm')
  const lech = lamTron(dem - sp.getFloat('ton'))
  doiTon(tx, sp, { loai: 'kiem_kho', soLuong: lech, nguoi, khoa })
  return { ton: dem, lech }
}

function xuLyHan(tx, nguoi, b) {
  const khoa = canKhoa(b)
  const sp = laySanPham(tx, b.san_pham)
  if (tim(tx, 'lich_su_kho', 'khoa', khoa)) return ketQua(sp)
  if (b.cach !== 'bo_hang' && b.cach !== 'tra_hang') loi('Chọn bỏ hoặc trả hàng')
  const sl = canSo(b.so_luong)
  if (sl < 0) loi('Số lượng không thể âm')
  sp.set('han_dung', canHan(b.han_moi))
  doiTon(tx, sp, { loai: b.cach, soLuong: sl === 0 ? 0 : -sl, nguoi, khoa })
  return ketQua(sp)
}

function maMoi(tx) {
  const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(2, 10).replace(/-/g, '')
  const dau = `HD${ngay}-`
  const kq = new DynamicModel({ n: 0 })
  // Dấu '.' đứng ngay sau '-' trong bảng mã, nên khoảng này là đúng các mã trong ngày
  tx.db().newQuery('SELECT COALESCE(MAX(CAST(substr(ma, 10) AS INTEGER)), 0) AS n FROM hoa_don WHERE ma >= {:a} AND ma < {:b}')
    .bind({ a: dau, b: `HD${ngay}.` }).one(kq)
  return dau + String(kq.n + 1).padStart(3, '0')
}

const traHoaDon = (hd, cu) => ({ id: hd.id, ma: hd.getString('ma'), tong_tien: hd.getInt('tong_tien'), cu: !!cu })

function ban(tx, nguoi, b) {
  const khoa = canKhoa(b)
  const cu = tim(tx, 'hoa_don', 'khoa', khoa)
  if (cu) return traHoaDon(cu, true)

  let nhapCu = null
  if (b.don_nhap) {
    nhapCu = tim(tx, 'don_nhap', 'id', String(b.don_nhap.id))
    if (!nhapCu || nhapCu.getInt('phien') !== b.don_nhap.phien) {
      throw new ApiError(409, 'Đơn nháp này đã được mở ở máy khác', {})
    }
  }
  if (!Array.isArray(b.dong) || !b.dong.length) loi('Đơn chưa có món nào')
  if (b.dong.length > 300) loi('Đơn quá nhiều dòng')

  const dong = b.dong.map((d) => {
    const soLuong = canSo(d.so_luong)
    if (soLuong <= 0) loi('Số lượng phải lớn hơn 0')
    const gia = canTien(d.gia)
    return { id: d.san_pham, soLuong, gia, thanhTien: Math.round(gia * soLuong) }
  })
  const tienHang = dong.reduce((t, d) => t + d.thanhTien, 0)
  const giam = b.giam_gia == null ? 0 : canTien(b.giam_gia, 'Số tiền giảm không hợp lệ')
  if (giam > tienHang) loi('Giảm giá nhiều hơn tiền hàng')
  const cach = b.thanh_toan || 'tien_mat'
  if (cach !== 'tien_mat' && cach !== 'chuyen_khoan') loi('Chọn tiền mặt hoặc chuyển khoản')
  const dua = b.khach_dua == null ? 0 : canTien(b.khach_dua, 'Tiền khách đưa không hợp lệ')
  if (dua && dua < tienHang - giam) loi('Khách đưa chưa đủ tiền')
  const hd = new Record(tx.findCollectionByNameOrId('hoa_don'))
  hd.set('ma', maMoi(tx))
  hd.set('thoi_gian', bayGio())
  hd.set('nguoi_ban', nguoi)
  hd.set('tien_hang', tienHang)
  hd.set('giam_gia', giam)
  hd.set('tong_tien', tienHang - giam)
  hd.set('thanh_toan', cach)
  hd.set('khach_dua', cach === 'tien_mat' ? dua : 0)
  hd.set('ten_khach', String(b.ten_khach || '').trim().slice(0, 100))
  hd.set('ghi_chu', String(b.ghi_chu || '').trim().slice(0, 500))
  hd.set('trang_thai', 'hoan_tat')
  hd.set('khoa', khoa)
  tx.save(hd)

  const bangCt = tx.findCollectionByNameOrId('hoa_don_chi_tiet')
  for (const d of dong) {
    const sp = laySanPham(tx, d.id)
    const ct = new Record(bangCt)
    ct.set('hoa_don', hd.id)
    ct.set('san_pham', sp.id)
    ct.set('ten', sp.getString('ten'))
    ct.set('don_vi', sp.getString('don_vi'))
    ct.set('gia', d.gia)
    ct.set('gia_von', sp.getInt('gia_nhap'))
    ct.set('so_luong', d.soLuong)
    ct.set('thanh_tien', d.thanhTien)
    tx.save(ct)
    doiTon(tx, sp, { loai: 'ban', soLuong: -d.soLuong, nguoi, hoaDon: hd.id })
  }
  if (nhapCu) tx.delete(nhapCu)
  return traHoaDon(hd)
}

function huy(tx, nguoi, _b, id) {
  let hd
  try { hd = tx.findRecordById('hoa_don', id) } catch (_) { throw new NotFoundError('Không tìm thấy hoá đơn') }
  if (hd.getString('trang_thai') === 'da_huy') loi('Hoá đơn này đã huỷ rồi')
  hd.set('trang_thai', 'da_huy')
  tx.save(hd)
  for (const ct of tx.findRecordsByFilter('hoa_don_chi_tiet', 'hoa_don = {:id}', '', 0, 0, { id })) {
    doiTon(tx, laySanPham(tx, ct.getString('san_pham')), { loai: 'huy', soLuong: ct.getFloat('so_luong'), nguoi, hoaDon: id })
  }
  return { id }
}

function importHang(tx, nguoi, b) {
  const khoa = canKhoa(b)
  const cu = tim(tx, 'lan_import', 'khoa', khoa)
  if (cu) return { them: cu.getInt('them'), cap_nhat: cu.getInt('cap_nhat') }
  if (!Array.isArray(b.dong) || !b.dong.length) loi('File không có dòng nào')
  if (b.dong.length > 5000) loi('Mỗi lần nhập tối đa 5000 dòng')
  const bang = tx.findCollectionByNameOrId('san_pham')
  const daGap = {}
  let them = 0, capNhat = 0
  b.dong.forEach((d, i) => {
    const o = `Dòng ${d.dong || i + 1}: `
    const barcode = String(d.barcode || '')
    if (barcode && daGap[barcode]) loi(o + 'trùng mã vạch trong file')
    daGap[barcode] = true
    if (!d.ten || !d.don_vi) loi(o + 'thiếu tên hoặc đơn vị')
    if (canTien(d.gia_ban, o + 'giá bán không hợp lệ') < 1) loi(o + 'giá bán phải lớn hơn 0')
    let sp = barcode ? tim(tx, 'san_pham', 'barcode', barcode) : null
    if (sp) capNhat++
    else {
      sp = new Record(bang)
      sp.set('barcode', barcode)
      sp.set('dang_ban', true)
      them++
    }
    sp.set('ten', String(d.ten))
    sp.set('don_vi', String(d.don_vi))
    sp.set('gia_ban', d.gia_ban)
    // Ô để trống thì giữ thông tin cũ
    if (d.gia_nhap != null) sp.set('gia_nhap', canTien(d.gia_nhap, o + 'giá nhập không hợp lệ'))
    require(`${__hooks}/lib/gia.js`)(d.gia_ban, sp.getInt('gia_nhap'), o)
    if (d.muc_sap_het != null) sp.set('muc_sap_het', canSo(d.muc_sap_het, o + 'mức sắp hết không hợp lệ'))
    if (d.nhom) sp.set('nhom', String(d.nhom))
    if (d.vi_tri) sp.set('vi_tri', String(d.vi_tri))
    if (d.han_dung) sp.set('han_dung', canHan(d.han_dung))
    const sl = d.so_luong == null ? 0 : canSo(d.so_luong, o + 'số lượng không hợp lệ')
    if (sl < 0) loi(o + 'số lượng không thể âm')
    if (sl > 0) {
      if (sp.isNew()) tx.save(sp)
      doiTon(tx, sp, { loai: 'nhap', soLuong: sl, nguoi })
    } else tx.save(sp)
  })
  const lan = new Record(tx.findCollectionByNameOrId('lan_import'))
  lan.set('khoa', khoa)
  lan.set('them', them)
  lan.set('cap_nhat', capNhat)
  lan.set('nguoi_lam', nguoi)
  tx.save(lan)
  return { them, cap_nhat: capNhat }
}

module.exports = { nhap, kiemKho, xuLyHan, ban, huy, importHang }
