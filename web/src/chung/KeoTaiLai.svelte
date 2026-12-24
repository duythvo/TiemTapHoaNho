<script lang="ts">
  import type { Snippet } from 'svelte'
  import RefreshCw from '@lucide/svelte/icons/refresh-cw'
  // Kéo xuống để tải lại; app cài trên iPhone không có sẵn việc này.
  let { onTaiLai, children, class: lop = '' }: { onTaiLai: () => Promise<unknown>; children: Snippet; class?: string } = $props()
  let el: HTMLElement, dau = 0, dangKeo = $state(false), keo = $state(0), dangTai = $state(false)
  const NGUONG = 70
  function chay(e: TouchEvent) {
    if (!dangKeo) return
    const d = e.touches[0].clientY - dau
    if (d <= 0 || el.scrollTop > 0) { keo = 0; return }
    keo = Math.min(110, d * 0.5)
  }
  async function tha() {
    dangKeo = false
    if (keo < NGUONG || dangTai) { keo = 0; return }
    dangTai = true; keo = 50
    try { await onTaiLai() } finally { dangTai = false; keo = 0 }
  }
</script>
<div bind:this={el} role="presentation" class="cuon {lop}" ontouchstart={(e) => { dangKeo = el.scrollTop <= 0 && !dangTai; dau = e.touches[0].clientY }} ontouchmove={chay} ontouchend={tha} ontouchcancel={() => { dangKeo = false; if (!dangTai) keo = 0 }}>
  <div class="flex items-end justify-center overflow-hidden text-chinh" style:height="{keo}px" style:transition={dangKeo ? 'none' : 'height .2s'}>
    <RefreshCw class="mb-3 {dangTai ? 'animate-spin' : ''}" style="transform: rotate({keo * 3}deg)" />
  </div>
  {@render children()}
</div>
