<script lang="ts">
  import WifiOff from '@lucide/svelte/icons/wifi-off'
  import { mang } from '../lib/mang.svelte'
  import { hang } from '../lib/hang.svelte'
  import { giuDangNhap } from '../lib/api'
  import { toast } from '../lib/toast'
  let hien = $state(false), dangThu = $state(false)
  // Chỉ hiện vạch khi chờ quá 300ms để không nhấp nháy
  $effect(() => {
    if (mang.dangCho > 0) { const h = setTimeout(() => (hien = true), 300); return () => clearTimeout(h) }
    hien = false
  })
  async function thu() {
    if (dangThu) return
    dangThu = true
    try { await hang.tai(); toast.thanhCong('Đã có mạng'); giuDangNhap() } catch { /* vẫn mất mạng */ } finally { dangThu = false }
  }
  $effect(() => {
    if (mang.coMang) return
    const h = setInterval(thu, 8000)
    addEventListener('online', thu)
    return () => { clearInterval(h); removeEventListener('online', thu) }
  })
  const luc = $derived(hang.luc ? new Date(hang.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '')
</script>
<div class="relative h-0" aria-hidden="true">{#if hien && mang.coMang}<div class="vach absolute inset-x-0 top-0 z-50 h-1"></div>{/if}</div>
{#if !mang.coMang}
  <button onclick={thu} class="flex w-full items-center justify-center gap-2 bg-canh-bao px-3 py-2 text-base font-semibold text-white">
    <WifiOff size={20} class="shrink-0" /><span>Mất mạng, chỉ xem giá{luc ? ` (lúc ${luc})` : ''}</span>
  </button>
{/if}
<style>
  .vach { background: linear-gradient(90deg, transparent, #4ade80, transparent); background-size: 50% 100%; background-repeat: no-repeat; animation: chay 1s linear infinite; }
  @keyframes chay { from { background-position: -60% 0 } to { background-position: 160% 0 } }
</style>
