<script lang="ts">
  import HopThoai from './HopThoai.svelte'
  import { docSo, docTien, hienSo, hienTien } from '../lib/tien'
  let { tieuDe, kieu, dau, choKhong = false, toiDa = kieu === 'so' ? 9999 : Infinity, goiY = [], onXong, onDong }: { tieuDe: string; kieu: 'tien' | 'so'; dau: number; choKhong?: boolean; toiDa?: number; goiY?: number[]; onXong: (n: number) => void; onDong: () => void } = $props()
  // svelte-ignore state_referenced_locally
  let chu = $state(dau ? String(dau).replace('.', ',') : '')
  const n = $derived(choKhong && !chu.trim() ? 0 : kieu === 'tien' ? docTien(chu) : docSo(chu))
  const dung = $derived(n != null && n >= 0 && (choKhong || kieu === 'tien' || n > 0) && n <= toiDa)
</script>
<HopThoai {tieuDe} {onDong}>
  <form onsubmit={(e) => { e.preventDefault(); if (dung) onXong(n!) }} class="space-y-3">
    <!-- svelte-ignore a11y_autofocus -->
    <input class="o so text-center text-3xl font-bold" inputmode={kieu === 'tien' ? 'numeric' : 'decimal'} autocomplete="off" autofocus onfocus={(e) => e.currentTarget.select()} bind:value={chu} aria-label={tieuDe} />
    {#if goiY.length}<div class="grid grid-cols-3 gap-2">{#each goiY as g (g)}<button type="button" class="nut-phu so px-1 text-base" onclick={() => onXong(g)}>{hienTien(g)}</button>{/each}</div>{/if}
    <p class="text-center text-mo">{n == null ? 'Chưa đúng số' : n > toiDa ? `Nhiều nhất ${kieu === 'so' ? hienSo(toiDa) : hienTien(toiDa)}` : kieu === 'tien' ? hienTien(n) : 'Hàng cân ký gõ được số lẻ, ví dụ 1,5'}</p>
    <button class="nut-chinh w-full" disabled={!dung}>Xong</button>
  </form>
</HopThoai>
