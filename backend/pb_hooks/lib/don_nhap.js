const matPhien = () => { throw new ApiError(409, 'Đơn nháp này đã được mở ở máy khác', {}) }
const tim = (tx, cot, giaTri) => {
  try { return tx.findFirstRecordByData('don_nhap', cot, giaTri) } catch (_) { return null }
}

function luu(tx, nguoi, b) {
  if (typeof b.khoa !== 'string' || b.khoa.length < 8) throw new BadRequestError('Thiếu khoá chống trùng')
  if (!Array.isArray(b.dong) || !b.dong.length || b.dong.length > 300) throw new BadRequestError('Đơn chưa có món nào')
  // Cùng khoá: máy gửi lại vì rớt mạng, ghi đè lên đúng nháp đó
  let r = tim(tx, 'khoa', b.khoa)
  if (r) {
    if (r.getString('nguoi_giu')) matPhien()
  } else if (b.id) {
    r = tim(tx, 'id', String(b.id))
    if (!r || r.getInt('phien') !== b.phien) matPhien()
  } else {
    r = new Record(tx.findCollectionByNameOrId('don_nhap'))
    r.set('nguoi_tao', nguoi)
  }
  r.set('khoa', b.khoa)
  r.set('ten_goi', String(b.ten_goi || '').slice(0, 100))
  r.set('dong', b.dong)
  r.set('them', b.them && typeof b.them === 'object' ? b.them : {})
  r.set('nguoi_giu', '')
  r.set('phien', r.getInt('phien') + 1)
  tx.save(r)
  return { id: r.id, phien: r.getInt('phien') }
}

function mo(tx, nguoi, b, id) {
  const r = tim(tx, 'id', id)
  if (!r) throw new NotFoundError('Đơn nháp này đã bán hoặc đã xoá')
  const giu = r.getString('nguoi_giu')
  if (giu && !b.lay_lai) {
    let ten = 'Máy khác'
    try { ten = tx.findRecordById('users', giu).getString('name') || ten } catch (_) {}
    throw new ApiError(409, `${ten} đang mở đơn này`, {})
  }
  r.set('nguoi_giu', nguoi)
  r.set('phien', r.getInt('phien') + 1)
  tx.save(r)
  return { id: r.id, phien: r.getInt('phien'), ten_goi: r.getString('ten_goi'), dong: JSON.parse(r.getString('dong')), them: JSON.parse(r.getString('them') || '{}') || {} }
}

function xoa(tx, _nguoi, b, id) {
  const r = tim(tx, 'id', id)
  if (!r) return { id }
  if (r.getInt('phien') !== b.phien) matPhien()
  tx.delete(r)
  return { id }
}

module.exports = { luu, mo, xoa }
