<script lang="ts">
  import type { Snippet } from 'svelte'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import { lui } from '../lib/duong.svelte'
  // truoc: hỏi lại trước khi rời trang
  let { tieuDe, ve, truoc = (d) => d(), children }: { tieuDe: string; ve: string; truoc?: (di: () => void) => void; children?: Snippet } = $props()
</script>
<header class="flex shrink-0 items-center gap-1 border-b border-vien bg-white px-1 py-1">
  <button class="nut-tron" onclick={() => truoc(() => lui(ve))} aria-label="Quay lại"><ArrowLeft /></button>
  <h1 class="flex-1 truncate text-xl font-bold">{tieuDe}</h1>
  {@render children?.()}
</header>
