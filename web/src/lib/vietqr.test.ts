import { expect, test } from 'vitest'
import { NGAN_HANG } from './ngan_hang'
import { noiDungQR, sachNoiDung } from './vietqr'
test('khớp mã do img.vietqr.io tạo ra', () => {
  expect(noiDungQR({ bin: '970418', soTk: '1234567890', tien: 90000, noiDung: 'HD261225001' })).toBe('00020101021238540010A00000072701240006970418011012345678900208QRIBFTTA53037045405900005802VN62150811HD26122500163040ACA')
})
test('không có số tiền thì khách tự nhập', () => { const s = noiDungQR({ bin: '970418', soTk: '1234567890' }); expect(s).toContain('010211'); expect(s).not.toContain('5405') })
test('nội dung bỏ dấu và ký tự lạ', () => { expect(sachNoiDung('Đơn HD261225-001, cô Bả!')).toBe('DON HD261225001 CO BA') })
test('mỗi mã ngân hàng một dòng', () => { expect(new Set(NGAN_HANG.map((n) => n[0])).size).toBe(NGAN_HANG.length) })
