<script lang="ts">
  import HopThoai from './HopThoai.svelte'
  import { duong, giuTrang, lui } from '../lib/duong.svelte'
  // Đặt vào trang có ô nhập: quay lại bằng nút hay vuốt về mà chưa lưu thì hỏi trước
  let { doi }: { doi: boolean } = $props()
  const id = duong.tren.id
  let ve = $state<string | null>(null)
  $effect(() => { if (doi) return giuTrang(id, (v) => (ve = v)) })
</script>
{#if ve !== null}<HopThoai tieuDe="Chưa lưu thay đổi" onDong={() => (ve = null)}><p class="mb-3">Rời trang này thì phần vừa nhập sẽ mất.</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (ve = null)}>Ở lại</button><button class="nut-loi" onclick={() => { const v = ve!; ve = null; lui(v) }}>Bỏ thay đổi</button></div></HopThoai>{/if}
