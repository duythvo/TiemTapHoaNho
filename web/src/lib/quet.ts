import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
const DANG = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] as const
export interface BoQuet { detect(nguon: HTMLCanvasElement): Promise<{ rawValue: string }[]> }
let san: Promise<BoQuet> | null = null

async function boThuVien(): Promise<BoQuet> {
  const { BarcodeDetector, prepareZXingModule } = await import('barcode-detector/ponyfill')
  // Dùng file wasm đóng gói cùng app, không tải từ CDN: chạy được khi mất mạng
  await prepareZXingModule({ overrides: { locateFile: (p: string, dau: string) => (p.endsWith('.wasm') ? wasmUrl : dau + p) }, fireImmediately: true })
  return new BarcodeDetector({ formats: [...DANG] })
}
async function tao(): Promise<BoQuet> {
  const Co = (window as any).BarcodeDetector
  try {
    if (Co && (await Co.getSupportedFormats()).includes('ean_13')) {
      const ho = await Co.getSupportedFormats()
      const bo = new Co({ formats: DANG.filter((d) => ho.includes(d)) })
      const thu = document.createElement('canvas'); thu.width = thu.height = 8; thu.getContext('2d')
      await bo.detect(thu) // có máy báo hỗ trợ nhưng gọi thì lỗi
      return bo
    }
  } catch { /* dùng thư viện */ }
  return boThuVien()
}
export const layBoQuet = () => (san ??= tao().catch((e) => { san = null; throw e }))

let tieng: AudioContext | null = null
export function bip() {
  navigator.vibrate?.(60)
  try {
    tieng ??= new AudioContext()
    const o = tieng.createOscillator(), g = tieng.createGain()
    o.frequency.value = 1200; g.gain.value = 0.15
    o.connect(g).connect(tieng.destination); o.start(); o.stop(tieng.currentTime + 0.08)
  } catch { /* không có tiếng cũng không sao */ }
}
