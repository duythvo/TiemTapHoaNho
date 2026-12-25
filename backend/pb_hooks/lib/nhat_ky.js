const TEN = { ten: 'tên', barcode: 'mã vạch', gia_ban: 'giá bán', gia_nhap: 'giá nhập', don_vi: 'đơn vị', nhom: 'nhóm', vi_tri: 'chỗ để', muc_sap_het: 'mức sắp hết', han_dung: 'hạn dùng' }
const tien = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ'
const hien = (k, v) => (k === 'gia_ban' || k === 'gia_nhap' ? tien(v) : v === '' ? 'trống' : String(v))
module.exports = {
  tien,
  ghi(app, auth, loai, moTa) {
    const r = new Record(app.findCollectionByNameOrId('nhat_ky'))
    if (auth && auth.collection().name === 'users') r.set('nguoi', auth.id)
    r.set('loai', loai); r.set('mo_ta', [...moTa].slice(0, 1000).join(''))
    app.save(r)
  },
  /** Chụp lại các ô trước khi sửa, để so ra đã đổi gì. */
  chup: (r) => Object.keys(TEN).reduce((o, k) => { o[k] = r.get(k); return o }, { hinh: r.getString('hinh'), dang_ban: r.getBool('dang_ban'), da_xoa: r.getBool('da_xoa'), ten: r.getString('ten') }),
  soHang(cu, moi) {
    if (!cu.da_xoa && moi.da_xoa) return `Xoá ${cu.ten}`
    const d = Object.keys(TEN).filter((k) => cu[k] !== moi[k]).map((k) => `${TEN[k]} ${hien(k, cu[k])} → ${hien(k, moi[k])}`)
    if (cu.hinh !== moi.hinh) d.push(moi.hinh ? 'đổi ảnh' : 'bỏ ảnh')
    if (cu.dang_ban !== moi.dang_ban) d.push(moi.dang_ban ? 'bán lại' : 'ngừng bán')
    return d.length ? `Sửa ${cu.ten}: ${d.join(', ')}` : ''
  },
  thuChi: (r) => `khoản ${r.getString('loai')} ${tien(r.getInt('so_tien'))} ${[r.getString('nhom'), r.getString('ghi_chu')].filter(Boolean).join(' · ')}`.trim()
}
