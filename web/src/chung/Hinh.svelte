<script lang="ts">
  import Package from '@lucide/svelte/icons/package'
  import { anh } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  let { sp, co = 'size-14' }: { sp: SanPham; co?: string } = $props()
  let hong = $state('')
  const u = $derived(anh(sp))
</script>
{#if u && hong !== u}
  <img src={u} alt="" loading="lazy" decoding="async" onerror={() => (hong = u)} class="{co} shrink-0 rounded-xl border border-vien bg-white object-cover" />
{:else}
  <div class="{co} flex shrink-0 items-center justify-center rounded-xl bg-chinh-nhat text-chinh"><Package /></div>
{/if}
