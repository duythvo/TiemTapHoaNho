// Nhóm hàng chỉ là chữ ghi trên từng món, nên đổi nhóm là sửa các món trong một lượt.
const loi = (chu) => { throw new BadRequestError(chu) }
const gon = (s) => String(s || '').normalize('NFC').trim().replace(/\s+/g, ' ')
const canDs = (ds) => {
  if (ds == null) return []
  if (!Array.isArray(ds) || ds.length > 5000) loi('Danh sách món không hợp lệ')
  return ds.map(String)
}
module.exports = {
  /** cu: tên đang có ('' là tạo mới). moi: tên mới ('' là xoá nhóm, món vẫn còn). them, bot: id món đưa vào, bỏ ra. */
  luu(tx, _nguoi, b) {
    const cu = String(b.cu || ''), moi = gon(b.moi), them = canDs(b.them), bot = canDs(b.bot)
    if (!cu && !moi) loi('Cần có tên nhóm')
    if ([...moi].length > 60) loi('Tên nhóm dài quá')
    if (!moi && them.length) loi('Cần có tên nhóm')
    const kq = []
    const doi = (r, nhom) => { if (r.getString('nhom') === nhom) return; r.set('nhom', nhom); tx.save(r); kq.push({ id: r.id, nhom }) }
    const lay = (id) => { try { return tx.findRecordById('san_pham', id) } catch (_) { return null } }
    // Máy khác đã chuyển món sang nhóm khác rồi thì để yên
    for (const id of bot) { const r = lay(id); if (r && r.getString('nhom') === cu) doi(r, '') }
    if (cu && cu !== moi) for (const r of tx.findRecordsByFilter('san_pham', 'nhom = {:cu}', '', 0, 0, { cu })) doi(r, moi)
    for (const id of them) { const r = lay(id); if (r && !r.getBool('da_xoa')) doi(r, moi) }
    return { ds: kq }
  }
}
