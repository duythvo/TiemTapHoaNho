// Doanh thu theo ngày giờ Việt Nam, không tính đơn đã huỷ.
module.exports = (tu, den) => {
  const MAU = /^\d{4}-\d{2}-\d{2}$/
  if (!MAU.test(tu || '') || !MAU.test(den || '') || tu > den) throw new BadRequestError('Khoảng ngày không hợp lệ')
  const moc = (ngay, cong) => {
    const d = new Date(new Date(ngay + 'T00:00:00Z').getTime() - 7 * 3600e3 + cong * 86400e3)
    return d.toISOString().replace('T', ' ')
  }
  const lay = (sql, mau, thamSo) => {
    const ds = arrayOf(new DynamicModel(mau))
    $app.db().newQuery(sql).bind(thamSo).all(ds)
    return JSON.parse(JSON.stringify(ds))
  }
  const khoang = { a: moc(tu, 0), b: moc(den, 1) }
  const dau = "FROM hoa_don h WHERE h.trang_thai = 'hoan_tat' AND h.thoi_gian >= {:a} AND h.thoi_gian < {:b}"
  const theoNgay = lay(`SELECT date(h.thoi_gian, '+7 hours') AS ngay, SUM(h.tong_tien) AS tien, COUNT(*) AS so_don ${dau} GROUP BY 1 ORDER BY 1`,
    { ngay: '', tien: 0, so_don: 0 }, khoang)
  const dauThang = new Date(den + 'T00:00:00Z')
  dauThang.setUTCDate(1)
  dauThang.setUTCMonth(dauThang.getUTCMonth() - 11)
  const theoThang = lay(`SELECT strftime('%Y-%m', h.thoi_gian, '+7 hours') AS thang, SUM(h.tong_tien) AS tien, COUNT(*) AS so_don ${dau} GROUP BY 1 ORDER BY 1`,
    { thang: '', tien: 0, so_don: 0 }, { a: moc(dauThang.toISOString().slice(0, 10), 0), b: khoang.b })
  const banChay = lay(`SELECT c.san_pham AS id, MAX(c.ten) AS ten, SUM(c.so_luong) AS so_luong, SUM(c.thanh_tien) AS tien
    FROM hoa_don h JOIN hoa_don_chi_tiet c ON c.hoa_don = h.id
    WHERE h.trang_thai = 'hoan_tat' AND h.thoi_gian >= {:a} AND h.thoi_gian < {:b}
    GROUP BY c.san_pham ORDER BY tien DESC LIMIT 20`, { id: '', ten: '', so_luong: -0, tien: 0 }, khoang)
  return {
    doanh_thu: theoNgay.reduce((t, d) => t + d.tien, 0),
    so_don: theoNgay.reduce((t, d) => t + d.so_don, 0),
    theo_ngay: theoNgay, theo_thang: theoThang, ban_chay: banChay
  }
}
