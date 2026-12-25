<script lang="ts" generics="T">
  import type { Snippet } from 'svelte'
  import PhanTrang from './PhanTrang.svelte'
  import { coDong } from '../lib/trang'
  // Có tong: máy chủ chia trang, ds là trang đang xem. Không có: ds là tất cả, bảng tự chia.
  // phan: 'gon' là 10 dòng cố định, false là bảng ngắn không cần chia trang.
  let { ten, cot, ds, dong, tong, trang = $bindable(1), moi = $bindable(), dv = 'dòng', trong = 'Chưa có gì', rong = '', dang = false, phan = true }: {
    ten: string; cot: { ten: string; phai?: boolean; an?: boolean }[]; ds: T[]; dong: Snippet<[T, number]>; tong?: number; trang?: number; moi?: number; dv?: string; trong?: string; rong?: string; dang?: boolean; phan?: boolean | 'gon'
  } = $props()
  let rieng = $state(coDong()), goc: HTMLElement
  const co = $derived(phan === 'gon' ? 10 : (moi ?? rieng)), n = $derived(tong ?? ds.length), t = $derived(Math.min(trang, Math.max(1, Math.ceil(n / co)))), dau = $derived((t - 1) * co)
  const xem = $derived(!phan || tong !== undefined ? ds : ds.slice(dau, dau + co))
  const len = () => { if (goc.getBoundingClientRect().top < 60) goc.scrollIntoView({ block: 'start' }) }
</script>
<div bind:this={goc} class="space-y-3">
  <div class="the overflow-x-auto"><table class="bang {n ? rong : ''}" aria-label={ten} aria-busy={dang}><thead><tr>{#each cot as c (c.ten)}<th scope="col" class={c.phai ? 'text-right' : ''}>{#if c.an}<span class="sr-only">{c.ten}</span>{:else}{c.ten}{/if}</th>{/each}</tr></thead>
    <tbody class={dang ? 'opacity-60' : ''}>{#each xem as x, i (i)}{@render dong(x, (phan ? dau : 0) + i)}{:else}<tr><td colspan={cot.length} class="p-8 text-center text-mo">{trong}</td></tr>{/each}</tbody></table></div>
  {#if phan}<PhanTrang bind:trang bind:moi={() => co, (v) => { if (moi === undefined) rieng = v; else moi = v }} tong={n} {dv} gon={phan === 'gon'} onSang={len} />{/if}
</div>
