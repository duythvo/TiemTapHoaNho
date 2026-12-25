<script lang="ts">
  import type { Snippet } from 'svelte'
  import X from '@lucide/svelte/icons/x'
  let { tieuDe, onDong, children }: { tieuDe: string; onDong: () => void; children: Snippet } = $props()
  let el: HTMLDialogElement
  $effect(() => { el.showModal() })
</script>
<dialog bind:this={el} oncancel={(e) => { e.preventDefault(); onDong() }} onclick={(e) => { if (e.target === el) onDong() }}
  class="cuon m-auto max-h-[90dvh] w-[min(26rem,calc(100vw-1.5rem))] rounded-2xl bg-white p-0 text-chu backdrop:bg-black/45">
  <div class="p-4">
    <div class="mb-3 flex items-start gap-2">
      <h2 class="flex-1 pt-2 text-xl font-bold break-words">{tieuDe}</h2>
      <button type="button" class="nut-tron -mt-1 -mr-2" onclick={onDong} aria-label="Đóng"><X /></button>
    </div>
    {@render children()}
  </div>
</dialog>
