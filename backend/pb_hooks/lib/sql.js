const MAU = /^\d{4}-\d{2}-\d{2}$/
/** 0 giờ ngày đó ở Việt Nam, viết theo giờ UTC như PocketBase lưu. */
const moc = (ngay, cong) => new Date(new Date(ngay + 'T00:00:00Z').getTime() - 7 * 3600e3 + (cong || 0) * 86400e3).toISOString().replace('T', ' ')
module.exports = {
  moc,
  khoang(tu, den) {
    if (!MAU.test(tu || '') || !MAU.test(den || '') || tu > den) throw new BadRequestError('Khoảng ngày không hợp lệ')
    return { a: moc(tu), b: moc(den, 1) }
  },
  lay(sql, mau, thamSo, db) {
    const ds = arrayOf(new DynamicModel(mau))
    ;(db || $app.db()).newQuery(sql).bind(thamSo || {}).all(ds)
    return JSON.parse(JSON.stringify(ds))
  }
}
