import type { TKAdmin } from './admin'
import * as X from 'xlsx'
import { chuanHoa } from './barcode'
import { docNgay, hienNgay } from './han'
import { loiGia, nghiGia, nghiHan, nghiMa, nghiSo } from './kiem_tra'
import { boDau, gonTen, timNhom, type SanPham } from './loc'
import { docSo, docTien } from './tien'

export interface DongHang { dong: number; ten: string; barcode: string; gia_ban: number; gia_nhap: number | null; don_vi: string; so_luong: number | null; muc_sap_het: number | null; nhom: string; vi_tri: string; han_dung: string; capNhat: boolean; canhBao: string }
export interface KetQuaDoc { dong: DongHang[]; loi: { dong: number; ten: string; lyDo: string }[] }
const COT: Record<string, string[]> = {
  ten: ['ten hang', 'ten', 'ten san pham', 'san pham'], barcode: ['ma vach', 'barcode', 'ma hang', 'ma'], gia_ban: ['gia ban', 'gia', 'gia ban le', 'don gia'], gia_nhap: ['gia nhap', 'gia von'],
  don_vi: ['don vi', 'dvt', 'don vi tinh'], so_luong: ['so luong', 'sl', 'ton', 'ton kho'], muc_sap_het: ['bao sap het', 'muc sap het', 'ton toi thieu'], nhom: ['nhom', 'nhom hang', 'loai'], vi_tri: ['vi tri', 'de o dau', 'ke'], han_dung: ['han dung', 'hsd', 'han su dung']
}
export const TIEU_DE = ['Tên hàng', 'Mã vạch', 'Giá bán', 'Giá nhập', 'Đơn vị', 'Số lượng', 'Báo sắp hết', 'Nhóm', 'Vị trí', 'Hạn dùng']

export function docExcel(buf: ArrayBuffer, hienCo: SanPham[]): KetQuaDoc {
  const wb = X.read(buf, { cellDates: false })
  const ws = wb.Sheets[wb.SheetNames[0]]
  if (!ws?.['!ref']) throw new Error('File trống')
  const vung = X.utils.decode_range(ws['!ref'])
  const o = (r: number, c: number): X.CellObject | undefined => ws[X.utils.encode_cell({ r, c })]
  const chu = (c?: X.CellObject) => (c?.v == null ? '' : String(c.v).trim())
  // Chỉ khác chữ hoa hay khoảng trắng thì vào chung một nhóm
  const coNhom = [...new Set(hienCo.map((x) => x.nhom).filter(Boolean))]
  const nhomDung = (t: string) => { const n = gonTen(t); if (!n) return ''; const co = timNhom(n, coNhom); if (!co) coNhom.push(n); return co ?? n }
  // Dòng tiêu đề: dòng đầu tiên có cả cột tên và giá bán
  let dau = -1, cot: Record<string, number> = {}
  for (let r = vung.s.r; r <= Math.min(vung.e.r, vung.s.r + 15) && dau < 0; r++) {
    const m: Record<string, number> = {}
    for (let c = vung.s.c; c <= vung.e.c; c++) {
      const t = boDau(chu(o(r, c))).replace(/\(.*\)|\*/g, '').trim()
      for (const k in COT) if (m[k] === undefined && COT[k].includes(t)) m[k] = c
    }
    if (m.ten !== undefined && m.gia_ban !== undefined) { dau = r; cot = m }
  }
  if (dau < 0) throw new Error('Không thấy cột "Tên hàng" và "Giá bán". Tải file mẫu để xem cách ghi.')
  const theoMa = new Map(hienCo.filter((x) => x.barcode).map((x) => [x.barcode, x]))
  const theoTen = new Set(hienCo.map((x) => boDau(x.ten)))
  const gapMa = new Map<string, number>(), kq: KetQuaDoc = { dong: [], loi: [] }

  for (let r = dau + 1; r <= vung.e.r; r++) {
    const lay = (k: string) => (cot[k] === undefined ? undefined : o(r, cot[k]))
    if (Object.keys(cot).every((k) => !chu(lay(k)))) continue
    const n = r + 1, ten = chu(lay('ten')), sai: string[] = []
    const soTien = (k: string) => { const c = lay(k); return c?.t === 'n' ? docTien(Math.round(c.v as number)) : docTien(chu(c)) }
    const so = (k: string) => { const c = lay(k); return !chu(c) ? null : c!.t === 'n' ? (c!.v as number) : docSo(chu(c)) }
    const gia_ban = soTien('gia_ban'), don_vi = chu(lay('don_vi'))
    if (!ten) sai.push('thiếu tên')
    if (!gia_ban) sai.push('giá bán chưa đúng')
    if (!don_vi) sai.push('thiếu đơn vị')
    const cGiaNhap = chu(lay('gia_nhap')), gia_nhap = cGiaNhap ? soTien('gia_nhap') : null
    if (cGiaNhap && gia_nhap == null) sai.push('giá nhập chưa đúng')
    const giaNhapCuoi = gia_nhap ?? theoMa.get(chuanHoa(chu(lay('barcode'))))?.gia_nhap ?? 0, lg = loiGia(gia_ban, giaNhapCuoi)
    if (lg.gia_ban) sai.push('giá bán: ' + lg.gia_ban.toLowerCase())
    if (lg.gia_nhap) sai.push('giá nhập: ' + lg.gia_nhap.toLowerCase())
    const so_luong = so('so_luong'), muc = so('muc_sap_het')
    if ((chu(lay('so_luong')) && so_luong == null) || (so_luong ?? 0) < 0) sai.push('số lượng chưa đúng')
    if ((chu(lay('muc_sap_het')) && muc == null) || (muc ?? 0) < 0) sai.push('mức báo sắp hết chưa đúng')
    // Mã vạch luôn đọc thành chữ; ô kiểu số lấy đủ chữ số, không lấy dạng 8.93E+12
    const cMa = lay('barcode')
    let barcode = cMa?.t === 'n' ? (Number.isSafeInteger(cMa.v) ? String(cMa.v) : 'x.x') : chu(cMa)
    if (/e\+|[.,]/i.test(barcode)) { sai.push('mã vạch bị Excel đổi dạng, sửa cột đó thành Text'); barcode = '' }
    barcode = chuanHoa(barcode)
    if (barcode) { const truoc = gapMa.get(barcode); if (truoc) sai.push(`trùng mã vạch với dòng ${truoc}`); else gapMa.set(barcode, n) }
    const cHan = lay('han_dung')
    let han_dung = ''
    if (chu(cHan)) {
      const d = cHan!.t === 'n' && (cHan!.v as number) < 100000 ? X.SSF.parse_date_code(cHan!.v as number) : null
      const s = d ? docNgay(`${d.d}/${d.m}/${d.y}`) : docNgay(chu(cHan))
      if (s) han_dung = s; else sai.push('hạn dùng chưa đúng')
    }
    if (sai.length) { kq.loi.push({ dong: n, ten: ten || '(không tên)', lyDo: sai.join(', ') }); continue }
    const co = !!barcode && theoMa.has(barcode)
    kq.dong.push({ dong: n, ten, barcode, gia_ban: gia_ban!, gia_nhap, don_vi, so_luong, muc_sap_het: muc, nhom: nhomDung(chu(lay('nhom'))), vi_tri: chu(lay('vi_tri')), han_dung, capNhat: co, canhBao: [...(!co && theoTen.has(boDau(ten)) ? ['Trùng tên với hàng đã có, sẽ thêm thành món mới'] : []), ...nghiGia(gia_ban!, giaNhapCuoi), ...nghiMa(barcode), ...nghiHan(han_dung), ...nghiSo(so_luong ?? 0, don_vi)].join('. ') })
  }
  return kq
}

export function fileMau(): ArrayBuffer {
  const ws = X.utils.aoa_to_sheet([TIEU_DE, ['Mì Hảo Hảo tôm chua cay', '', 4500, 3800, 'gói', 30, 10, 'Mì', 'Kệ 1', '25/03/2027'], ['Gạo ST25', '', 32000, 27000, 'ký', 50, 10, 'Gạo', '', '']])
  // Để sẵn 500 ô mã vạch dạng chữ, không mất số 0 đầu
  for (let r = 1; r <= 500; r++) { const a = X.utils.encode_cell({ r, c: 1 }); ws[a] = { t: 's', v: ws[a]?.v ?? '', z: '@' } }
  ws['!ref'] = 'A1:J501'
  ws['!cols'] = [34, 18, 12, 12, 10, 10, 12, 14, 14, 14].map((wch) => ({ wch }))
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Hàng hoá')
  return X.write(wb, { type: 'array', bookType: 'xlsx' })
}

/** Cột trùng tên với file mẫu nên sửa giá xong nhập lại được. Riêng tồn ghi "Tồn hiện tại" để lúc nhập lại không bị cộng thêm vào kho. */
export function xuatExcel(ds: SanPham[]): ArrayBuffer {
  const ws = X.utils.aoa_to_sheet([['Tên hàng', 'Mã vạch', 'Giá bán', 'Giá nhập', 'Đơn vị', 'Tồn hiện tại', 'Báo sắp hết', 'Nhóm', 'Vị trí', 'Hạn dùng', 'Tình trạng'],
    ...ds.map((x) => [x.ten, x.barcode, x.gia_ban, x.gia_nhap || '', x.don_vi, x.ton, x.muc_sap_het || '', x.nhom, x.vi_tri, hienNgay(x.han_dung), x.dang_ban ? 'Đang bán' : 'Ngừng bán'])])
  for (let r = 1; r <= ds.length; r++) {
    ws[X.utils.encode_cell({ r, c: 1 })].z = '@' // mã vạch là chữ, không mất số 0 đầu
    for (const c of [2, 3]) { const o = ws[X.utils.encode_cell({ r, c })]; if (o?.t === 'n') o.z = '#,##0' }
  }
  ws['!cols'] = [38, 18, 12, 12, 10, 13, 12, 18, 16, 13, 12].map((wch) => ({ wch }))
  ws['!autofilter'] = { ref: ws['!ref']! }
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Sản phẩm')
  return X.write(wb, { type: 'array', bookType: 'xlsx' })
}
/** Báo cáo của trang quản trị: mỗi loại số liệu một trang tính. */
export function xuatBaoCao(tk: TKAdmin, tu: string, den: string): ArrayBuffer {
  const wb = X.utils.book_new()
  const them = (ten: string, dong: (string | number)[][], rong: number[]) => {
    const ws = X.utils.aoa_to_sheet(dong)
    for (const [k, o] of Object.entries(ws)) if (k[0] !== '!' && o.t === 'n') o.z = Number.isInteger(o.v) ? '#,##0' : '#,##0.###'
    ws['!cols'] = rong.map((wch) => ({ wch })); X.utils.book_append_sheet(wb, ws, ten)
  }
  them('Tổng quan', [['Từ ngày', hienNgay(tu)], ['Đến ngày', hienNgay(den)], ['Doanh thu', tk.doanh_thu], ['Số đơn', tk.so_don], ['Lãi bán hàng (ước tính)', tk.lai], ['Tiền hàng chưa ghi giá nhập', tk.chua_gia_von], ['Tiền mặt', tk.doanh_thu - tk.chuyen_khoan], ['Chuyển khoản', tk.chuyen_khoan], ['Thu khác', tk.thu_khac], ['Đã chi', tk.chi], ['Số đơn đã huỷ', tk.huy.so], ['Tiền đơn đã huỷ', tk.huy.tien]], [30, 18])
  them('Theo ngày', [['Ngày', 'Số đơn', 'Doanh thu'], ...tk.theo_ngay.map((x) => [hienNgay(x.ngay), x.so_don, x.tien])], [14, 10, 16])
  them('Bán chạy', [['Món', 'Số lượng', 'Tiền'], ...tk.ban_chay.map((x) => [x.ten, x.so_luong, x.tien])], [40, 12, 16])
  them('Theo nhóm', [['Nhóm', 'Tiền'], ...tk.theo_nhom.map((x) => [x.ten || 'Chưa có nhóm', x.tien])], [30, 16])
  them('Theo người bán', [['Người bán', 'Số đơn', 'Tiền'], ...tk.theo_nguoi.map((x) => [x.ten, x.so_don, x.tien])], [24, 10, 16])
  them('Thu chi', [['Loại', 'Nhóm', 'Tiền'], ...tk.thu_chi.map((x) => [x.loai === 'thu' ? 'Thu' : 'Chi', x.nhom, x.tien])], [10, 26, 16])
  return X.write(wb, { type: 'array', bookType: 'xlsx' })
}
