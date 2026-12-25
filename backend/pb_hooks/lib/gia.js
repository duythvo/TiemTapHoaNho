// Chặn gõ nhầm giá. Giá nhập 0 là chưa ghi.
module.exports = (ban, nhap, o) => {
  const loi = (chu) => { throw new BadRequestError((o || '') + chu) }
  if (ban < 100) loi('Giá bán thấp quá, gõ đủ số 0 giúp')
  if (nhap > 0 && nhap < 100) loi('Giá nhập thấp quá, gõ đủ số 0 giúp')
  if (nhap > 0 && ban <= nhap) loi('Giá bán phải cao hơn giá nhập')
}
