<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import Plus from '@lucide/svelte/icons/plus'
  import Bang from '../../chung/Bang.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { di } from '../../lib/duong.svelte'
  import { hang } from '../../lib/hang.svelte'
  import { ganHan, sapHet } from '../../lib/loc'
  import { mang } from '../../lib/mang.svelte'
  let { bang = false }: { bang?: boolean } = $props()
  const dem = $derived.by(() => { const m = new Map<string, number>(); for (const x of hang.ds) m.set(x.nhom, (m.get(x.nhom) ?? 0) + 1); return m })
  const dong_ = $derived([...hang.nhom, ...(dem.get('') ? [''] : [])].map((ten) => { const d = hang.dangBan.filter((x) => x.nhom === ten); return { ten, so: dem.get(ten) ?? 0, han: d.filter((x) => ganHan(x)).length, het: d.filter(sapHet).length } }))
</script>
<div class="space-y-3 {bang ? '' : 'mx-auto max-w-xl'}">
  <button class="nut-chinh {bang ? '' : 'w-full'}" disabled={!mang.coMang || !hang.ds.length} onclick={() => di('quan-ly/nhom-moi')}><Plus size={20} />Thêm nhóm</button>
  {#if !hang.sanSang}<Skeleton dong={4} />
  {:else if bang}<Bang ten="Nhóm hàng" cot={[{ ten: 'Tên nhóm' }, { ten: 'Số món', phai: true }, { ten: 'Gần hết hạn', phai: true }, { ten: 'Sắp hết hàng', phai: true }]} ds={dong_} dv="nhóm" trong="Chưa có nhóm nào">
    {#snippet dong(n)}<tr><td class="p-0!">{#if n.ten}<button class="min-h-12 w-full p-3 text-left font-semibold break-words text-chinh" onclick={() => di(`quan-ly/nhom/${encodeURIComponent(n.ten)}`)}>{n.ten}</button>{:else}<span class="block p-3 text-mo">Chưa xếp nhóm</span>{/if}</td><td class="so text-right">{n.so}</td><td class="so text-right {n.han ? 'font-semibold text-canh-bao' : 'text-mo'}">{n.han}</td><td class="so text-right {n.het ? 'font-semibold text-canh-bao' : 'text-mo'}">{n.het}</td></tr>{/snippet}</Bang>
  {:else}
    {#if hang.nhom.length}<div class="the divide-y divide-vien overflow-hidden">{#each hang.nhom as n (n)}
      <button class="flex min-h-14 w-full items-center gap-3 p-3 text-left" onclick={() => di(`quan-ly/nhom/${encodeURIComponent(n)}`)}><span class="flex-1 font-semibold break-words">{n}</span><span class="so shrink-0 text-mo">{dem.get(n)} món</span><ChevronRight size={20} class="shrink-0 text-mo" /></button>{/each}</div>
    {:else}<p class="p-6 text-center text-mo">{hang.ds.length ? 'Chưa có nhóm nào.' : 'Thêm hàng trước rồi mới xếp nhóm được.'}</p>{/if}
    {#if hang.ds.length && dem.get('')}<p class="px-1 text-mo">{dem.get('')} món chưa xếp nhóm.</p>{/if}
  {/if}
</div>
