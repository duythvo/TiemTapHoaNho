import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, vao } from './chung'
// Vẽ mã EAN-13 vào video giả làm camera, chạy đúng bộ đọc wasm đóng gói trong app.
test('camera đọc được mã vạch và hiện giá', async ({ mc }, info) => {
  const MA = '8934563635138'
  await mc.themHang({ ten: 'Mì quét camera', barcode: MA, gia_ban: 4500 })
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
  const dao = (x: string) => [...x].map((b) => 1 - +b).join(''), R = L.map(dao), G = R.map((x) => [...x].reverse().join(''))
  const D = 'LGLLGG' // số đầu 8 dùng kiểu LGLGLG
  const kieu = ({ 8: 'LGLGGL', 4: D } as Record<string, string>)[MA[0]]
  const vach = '101' + [...MA.slice(1, 7)].map((d, i) => (kieu[i] === 'L' ? L : G)[+d]).join('') + '01010' + [...MA.slice(7)].map((d) => R[+d]).join('') + '101'
  const W = 1280, H = 720, Y = Buffer.alloc(W * H, 225), m = 6, x0 = (W - 95 * m) >> 1
  for (let y = 230; y < 490; y++) for (let i = 0; i < 95; i++) if (vach[i] === '1') Y.fill(25, y * W + x0 + i * m, y * W + x0 + (i + 1) * m)
  const khung = Buffer.concat([Buffer.from('FRAME\n'), Y, Buffer.alloc((W * H) / 2, 128)])
  const tep = join(info.outputDir, '..', 'camera.y4m')
  writeFileSync(tep, Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F15:1 Ip A1:1 C420jpeg\n`), ...Array(8).fill(khung)]))
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=' + tep] })
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['camera'], serviceWorkers: 'block' })).newPage()
  const ngoai: string[] = []; p.on('request', (r) => { if (!r.url().startsWith(mc.url) && /^http/.test(r.url())) ngoai.push(r.url()) })
  await vao(p, mc)
  const t = Date.now(); await p.getByLabel('Quét mã vạch').click()
  await expect(p.getByRole('region', { name: 'Món vừa quét' }).getByText('Mì quét camera')).toBeVisible({ timeout: 10000 })
  console.log('Từ lúc bấm mở camera tới lúc ra giá:', Date.now() - t, 'ms')
  await expect(p.getByRole('region', { name: 'Món vừa quét' }).getByText('4.500đ', { exact: true })).toBeVisible(); const mon = p.getByRole('region', { name: 'Món vừa quét' })
  await mon.getByRole('button', { name: /Thêm vào đơn/ }).click(); await expect(mon).toBeHidden()
  await p.waitForTimeout(2500); await expect(mon).toBeHidden() // mã vẫn nằm trong khung thì không hiện lại
  await expect(p.getByRole('button', { name: /Xem đơn \(1 món\) · 4.500đ/ })).toBeVisible()
  expect(ngoai).toEqual([])
  await b.close()
})
