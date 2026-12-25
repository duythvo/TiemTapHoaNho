// Chạy một nghiệp vụ trong transaction rồi trả JSON.
module.exports = (e, tep, ham) => {
  const viec = require(`${__hooks}/lib/${tep}.js`)[ham]
  const body = JSON.parse(JSON.stringify(e.requestInfo().body || {}))
  const id = e.request.pathValue('id')
  let kq
  e.app.runInTransaction((tx) => {
    kq = viec(tx, e.auth.id, body, id)
    if (tep === 'nhom' && kq.ds.length) require(`${__hooks}/lib/nhat_ky.js`).ghi(tx, e.auth, 'nhom', !body.moi ? `Xoá nhóm ${body.cu}` : !body.cu ? `Thêm ${kq.ds.length} món vào nhóm ${body.moi}` : `Sửa nhóm ${body.cu}${body.cu === body.moi ? '' : ` → ${body.moi}`}, ${kq.ds.length} món đổi`)
  })
  return e.json(200, kq)
}
