<script lang="ts">
  import HopThoai from './HopThoai.svelte'
  import { duong, giuTrang, lui } from '../lib/duong.svelte'
  // Đặt vào trang có ô nhập: quay lại bằng nút hay vuốt về mà chưa lưu thì hỏi trước
  let { doi }: { doi: boolean } = $props()
  const id = duong.tren.id
  let ve = $state<string | null>(null), viec: (() => void) | null = null
  /** Nút "Không sửa nữa": có gì chưa lưu thì hỏi trước khi bỏ. */
  export function hoi(lam: () => void) { if (!doi) return lam(); viec = lam; ve = '' }
  $effect(() => { if (doi) return giuTrang(id, (v) => { viec = null; ve = v }) })
</script>
{#if ve !== null}<HopThoai tieuDe="Chưa lưu thay đổi" onDong={() => (ve = null)}><p class="mb-3">Bỏ thì phần vừa nhập sẽ mất.</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (ve = null)}>Ở lại</button><button class="nut-loi" onclick={() => { const v = ve!, lam = viec; ve = null; viec = null; if (lam) lam(); else lui(v) }}>Bỏ thay đổi</button></div></HopThoai>{/if}
