<script lang="ts">
  import type { Snippet } from 'svelte'
  import Package from '@lucide/svelte/icons/package'
  import { anh } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { hienTien } from '../lib/tien'
  let { sp, bam, chon = false, children }: { sp: SanPham; bam: () => void; chon?: boolean; children?: Snippet } = $props()
  let hong = $state('')
  const u = $derived(anh(sp))
</script>
<div class="o-hang relative flex flex-col overflow-hidden rounded-xl border bg-white {chon ? 'border-chinh ring-1 ring-chinh' : 'border-vien'}">
  <button class="flex flex-1 flex-col text-left" onclick={bam}>
    <span class="flex aspect-square w-full items-center justify-center overflow-hidden bg-stone-100 text-stone-400">
      {#if u && hong !== u}<img src={u} alt="" loading="lazy" decoding="async" class="size-full object-cover" onerror={() => (hong = u)} />{:else}<Package size={36} />{/if}
    </span>
    <span class="flex w-full flex-1 flex-col p-2"><span class="line-clamp-2 min-h-[2.5em] text-[.95rem] leading-tight break-words">{sp.ten}</span><span class="so mt-1 block font-bold break-all text-chinh">{hienTien(sp.gia_ban)}</span></span>
  </button>
  {#if children}<div class="pointer-events-none absolute inset-x-1 top-0 aspect-square"><div class="absolute inset-x-0 bottom-1 *:pointer-events-auto">{@render children()}</div></div>{/if}
</div>
