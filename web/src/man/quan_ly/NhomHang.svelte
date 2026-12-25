<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import Plus from '@lucide/svelte/icons/plus'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { di } from '../../lib/duong.svelte'
  import { hang } from '../../lib/hang.svelte'
  import { mang } from '../../lib/mang.svelte'
  const dem = $derived.by(() => { const m = new Map<string, number>(); for (const x of hang.ds) m.set(x.nhom, (m.get(x.nhom) ?? 0) + 1); return m })
</script>
<div class="mx-auto max-w-xl space-y-3">
  <button class="nut-chinh w-full" disabled={!mang.coMang || !hang.ds.length} onclick={() => di('quan-ly/nhom-moi')}><Plus size={20} />Thêm nhóm</button>
  {#if !hang.sanSang}<Skeleton dong={4} />
  {:else}
    {#if hang.nhom.length}<div class="the divide-y divide-vien overflow-hidden">{#each hang.nhom as n (n)}
      <button class="flex min-h-14 w-full items-center gap-3 p-3 text-left" onclick={() => di(`quan-ly/nhom/${encodeURIComponent(n)}`)}><span class="flex-1 font-semibold break-words">{n}</span><span class="so shrink-0 text-mo">{dem.get(n)} món</span><ChevronRight size={20} class="shrink-0 text-mo" /></button>{/each}</div>
    {:else}<p class="p-6 text-center text-mo">{hang.ds.length ? 'Chưa có nhóm nào.' : 'Thêm hàng trước rồi mới xếp nhóm được.'}</p>{/if}
    {#if hang.ds.length && dem.get('')}<p class="px-1 text-mo">{dem.get('')} món chưa xếp nhóm.</p>{/if}
  {/if}
</div>
