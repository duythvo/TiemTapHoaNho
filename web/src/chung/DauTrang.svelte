<script lang="ts">
  import type { Snippet } from 'svelte'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import { quayLai } from '../lib/duong.svelte'
  let { tieuDe, ve, children }: { tieuDe: string; ve: string; children?: Snippet } = $props()
</script>
<header class="flex shrink-0 items-center gap-1 border-b border-vien bg-white px-1 py-1">
  <button class="nut-tron" onclick={() => quayLai(ve)} aria-label="Quay lại"><ArrowLeft /></button>
  <h1 class="flex-1 truncate text-xl font-bold">{tieuDe}</h1>
  {@render children?.()}
</header>
