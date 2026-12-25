<script lang="ts">
  import { hienTien } from '../../lib/tien'
  let { ds }: { ds: { id: string; ten: string; tien: number; phu?: string }[] } = $props()
  const cao = $derived(Math.max(1, ...ds.map((d) => d.tien)))
</script>
<ul class="space-y-3">{#each ds as d (d.id)}<li><div class="flex items-baseline justify-between gap-3"><span class="truncate">{d.ten}{#if d.phu}<span class="text-sm text-mo">{' · ' + d.phu}</span>{/if}</span><span class="so shrink-0 font-semibold">{hienTien(d.tien)}</span></div><div class="mt-1 h-2 rounded-full" style:background="var(--mn)"><div class="h-full rounded-full" style:background="var(--m)" style:width="{(d.tien / cao) * 100}%"></div></div></li>{:else}<li class="py-4 text-center text-mo">Chưa bán gì trong khoảng này</li>{/each}</ul>
