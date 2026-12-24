<script lang="ts">
  // Lướt tới gần đáy thì tải tiếp. Lỗi thì dừng, chờ người dùng bấm.
  let { conNua, dangTai = false, loi = '', taiThem }: { conNua: boolean; dangTai?: boolean; loi?: string; taiThem: () => void } = $props()
  let el = $state<HTMLElement>()
  $effect(() => {
    if (!el || !conNua || loi || dangTai) return
    const o = new IntersectionObserver((x) => { if (x.some((i) => i.isIntersecting)) taiThem() }, { rootMargin: '500px' })
    o.observe(el)
    return () => o.disconnect()
  })
</script>
{#if loi}
  <div class="py-4 text-center"><p class="mb-2 text-loi">{loi}</p><button class="nut-phu" onclick={taiThem}>Thử lại</button></div>
{:else if conNua}
  <div bind:this={el} class="py-4 text-center text-mo">Đang tải thêm…</div>
{/if}
