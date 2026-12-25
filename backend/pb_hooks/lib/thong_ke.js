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
  const [don] = lay(`SELECT COALESCE(SUM(h.giam_gia), 0) AS giam, COALESCE(SUM(CASE WHEN h.thanh_toan = 'chuyen_khoan' THEN h.tong_tien END), 0) AS ck ${dau}`, { giam: 0, ck: 0 }, khoang)
  // Món chưa ghi giá nhập thì không tính lãi được, báo riêng chứ không coi là lãi hết
  const [von] = lay(`SELECT COALESCE(CAST(ROUND(SUM(CASE WHEN c.gia_von > 0 THEN c.thanh_tien - c.gia_von * c.so_luong END)) AS INTEGER), 0) AS lai,
      COALESCE(SUM(CASE WHEN c.gia_von > 0 THEN 0 ELSE c.thanh_tien END), 0) AS thieu
    FROM hoa_don h JOIN hoa_don_chi_tiet c ON c.hoa_don = h.id
    WHERE h.trang_thai = 'hoan_tat' AND h.thoi_gian >= {:a} AND h.thoi_gian < {:b}`, { lai: 0, thieu: 0 }, khoang)
  const thuChi = lay('SELECT loai, nhom, SUM(so_tien) AS tien FROM thu_chi WHERE ngay >= {:tu} AND ngay <= {:den} GROUP BY 1, 2 ORDER BY tien DESC',
    { loai: '', nhom: '', tien: 0 }, { tu, den })
  const cong = (loai) => thuChi.filter((x) => x.loai === loai).reduce((t, x) => t + x.tien, 0)
  return {
    chuyen_khoan: don.ck, lai: von.lai - don.giam, chua_gia_von: von.thieu,
    thu_khac: cong('thu'), chi: cong('chi'), thu_chi: thuChi,
    doanh_thu: theoNgay.reduce((t, d) => t + d.tien, 0),
    so_don: theoNgay.reduce((t, d) => t + d.so_don, 0),
    theo_ngay: theoNgay, theo_thang: theoThang, ban_chay: banChay
  }
}
