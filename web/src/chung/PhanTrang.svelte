<script lang="ts">
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import { hienSo } from '../lib/tien'
  import { CO_DONG, dayTrang, nhoCoDong } from '../lib/trang'
  // gon: chỗ hẹp, số dòng mỗi trang cố định
  let { trang = $bindable(), moi = $bindable(), tong, dv = 'món', gon = false, onSang }: { trang: number; moi: number; tong: number; dv?: string; gon?: boolean; onSang?: () => void } = $props()
  const so = $derived(Math.max(1, Math.ceil(tong / moi)))
  // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu
  $effect(() => { if (trang > so) trang = so })
  const sang = (n: number) => { trang = n; onSang?.() }
  function doiMoi(n: number) { trang = Math.floor(((trang - 1) * moi) / n) + 1; moi = n; nhoCoDong(n) }
</script>
{#if tong}<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
  {#if !gon}<label class="flex items-center gap-2 text-mo">Mỗi trang<select class="o w-20" value={moi} onchange={(e) => doiMoi(Number(e.currentTarget.value))} aria-label="Số {dv} mỗi trang">{#each CO_DONG as n (n)}<option value={n}>{n}</option>{/each}</select></label>{/if}
  <span class="so text-mo">{hienSo((trang - 1) * moi + 1)}–{hienSo(Math.min(trang * moi, tong))} trong {hienSo(tong)} {dv}</span>
  <nav class="flex flex-wrap items-center justify-center gap-1 {gon ? '' : 'w-full sm:w-auto'}" aria-label="Phân trang"><button class="nut-tron size-10" disabled={trang <= 1} onclick={() => sang(trang - 1)} aria-label="Trang trước"><ChevronLeft size={20} /></button>
    {#each dayTrang(trang, so) as n, i (i)}{#if n}<button class="so h-10 min-w-10 rounded-lg px-1 font-semibold {n === trang ? 'bg-chinh text-white' : 'border border-vien bg-white'}" aria-current={n === trang ? 'page' : undefined} aria-label="Trang {n}" onclick={() => sang(n)}>{n}</button>{:else}<span class="px-0.5 text-mo">…</span>{/if}{/each}
    <button class="nut-tron size-10" disabled={trang >= so} onclick={() => sang(trang + 1)} aria-label="Trang sau"><ChevronRight size={20} /></button></nav></div>{/if}
