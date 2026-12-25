<script lang="ts">
  import X from '@lucide/svelte/icons/x'
  import { dangLoc, locTrong, type LocThem } from '../lib/loc_them'
  let { l = $bindable(), goc = '' }: { l: LocThem; goc?: LocThem['trangThai'] } = $props()
  const ds = $derived(dangLoc(l, goc))
</script>
{#if ds.length}<div class="flex flex-wrap items-center gap-2">{#each ds as d (d.ten)}<button class="inline-flex min-h-9 max-w-full items-center gap-1 rounded-full bg-chinh-nhat px-3 text-sm font-medium text-chinh-dam" onclick={() => (l = { ...l, ...d.bo })} aria-label="Bỏ lọc {d.ten}"><span class="truncate">{d.ten}</span><X size={14} class="shrink-0" /></button>{/each}
  <button class="min-h-9 px-2 text-sm font-semibold text-chinh" onclick={() => (l = locTrong(goc))}>Xoá hết</button></div>{/if}
