<script lang="ts">
  import Flashlight from '@lucide/svelte/icons/flashlight'
  import { chuanHoa, taoChongLap } from '../lib/barcode'
  import { bip, layBoQuet } from '../lib/quet'
  let { onMa, tamDung = false }: { onMa: (ma: string) => void; tamDung?: boolean } = $props()
  let video: HTMLVideoElement, loi = $state(''), sanSang = $state(false), go = $state(''), coDen = $state(false), den = $state(false)
  let luong: MediaStream | null = null
  const moi = taoChongLap(1500)
  let cuoi = ''

  $effect(() => {
    let dung = false, hen = 0
    const vai = document.createElement('canvas')
    const ve = vai.getContext('2d', { willReadFrequently: true })!
    async function batDau() {
      if (!navigator.mediaDevices?.getUserMedia) { loi = 'Camera chỉ chạy khi mở app bằng địa chỉ https. Bạn gõ mã ở dưới giúp.'; return }
      try {
        const l = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } })
        if (dung) return l.getTracks().forEach((t) => t.stop())
        luong = l; video.srcObject = l
        await video.play()
        const [t] = l.getVideoTracks()
        const kha: any = t.getCapabilities?.() ?? {}
        coDen = !!kha.torch
        if (kha.focusMode?.includes('continuous')) t.applyConstraints({ advanced: [{ focusMode: 'continuous' } as any] }).catch(() => {})
      } catch (e: any) {
        if (dung) return
        loi = e?.name === 'NotAllowedError' ? 'App chưa được dùng camera. Vào cài đặt của trình duyệt, cho phép Camera rồi mở lại màn này.' : 'Không mở được camera. Bạn gõ mã ở dưới giúp.'
        return
      }
      try {
        const bo = await layBoQuet()
        sanSang = true
        const vong = async () => {
          if (dung) return
          const bat = performance.now()
          if (video.readyState >= 2 && !document.hidden) {
            const W = video.videoWidth, H = video.videoHeight
            const w = W * 0.9, h = H * 0.5 // vùng khung ngắm
            vai.width = w; vai.height = h
            ve.drawImage(video, (W - w) / 2, (H - h) / 2, w, h, 0, 0, w, h)
            try {
              const [m] = await bo.detect(vai)
              if (m && !dung) { const ma = chuanHoa(m.rawValue); if (tamDung) { if (ma === cuoi) moi(ma) } else if (moi(ma)) { cuoi = ma; bip(); onMa(ma) } }
            } catch { /* khung hình lỗi, chờ khung sau */ }
          }
          hen = window.setTimeout(vong, Math.max(0, 66 - (performance.now() - bat)) + (tamDung ? 200 : 0)) // tối đa 15 lần/giây
        }
        vong()
      } catch { if (!dung) loi = 'Chưa tải được bộ đọc mã. Bạn gõ mã ở dưới giúp.' }
    }
    batDau()
    return () => { dung = true; clearTimeout(hen); luong?.getTracks().forEach((t) => t.stop()); luong = null }
  })
  async function batDen() {
    try { await luong!.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: !den } as any] }); den = !den } catch { coDen = false }
  }
</script>
<div class="flex h-full flex-col bg-black">
  <div class="relative min-h-0 flex-1 overflow-hidden">
    <!-- svelte-ignore a11y_media_has_caption -->
    <video bind:this={video} playsinline muted class="absolute inset-0 size-full object-cover"></video>
    {#if loi}<p class="absolute inset-0 flex items-center justify-center p-6 text-center text-lg text-white" role="alert">{loi}</p>
    {:else}
      <div class="pointer-events-none absolute inset-x-6 top-1/2 h-[42%] max-h-56 -translate-y-1/2 rounded-2xl border-4 border-white/90 shadow-[0_0_0_999px_rgb(0_0_0/.35)]"></div>
      <p class="absolute inset-x-0 bottom-2 text-center text-base text-white">{sanSang ? 'Đưa mã vạch vào khung' : 'Đang mở camera…'}</p>
    {/if}
    {#if coDen}<button class="nut-tron absolute top-2 right-2 {den ? 'bg-yellow-300 text-black' : 'bg-black/50 text-white'}" onclick={batDen} aria-label="Bật tắt đèn" aria-pressed={den}><Flashlight /></button>{/if}
  </div>
  <form class="flex shrink-0 gap-2 bg-white p-2" onsubmit={(e) => { e.preventDefault(); const m = chuanHoa(go); if (m) { go = ''; onMa(m) } }}>
    <input class="o flex-1" inputmode="numeric" placeholder="Hoặc gõ mã vạch" aria-label="Gõ mã vạch" bind:value={go} />
    <button class="nut-chinh" disabled={!go.trim()}>Tìm</button>
  </form>
</div>
