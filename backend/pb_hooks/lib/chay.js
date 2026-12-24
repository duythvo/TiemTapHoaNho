// Chạy một nghiệp vụ trong transaction rồi trả JSON.
module.exports = (e, tep, ham) => {
  const viec = require(`${__hooks}/lib/${tep}.js`)[ham]
  const body = JSON.parse(JSON.stringify(e.requestInfo().body || {}))
  const id = e.request.pathValue('id')
  let kq
  e.app.runInTransaction((tx) => { kq = viec(tx, e.auth.id, body, id) })
  return e.json(200, kq)
}
