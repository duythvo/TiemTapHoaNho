<script lang="ts">
  import Minus from '@lucide/svelte/icons/minus'
  import Plus from '@lucide/svelte/icons/plus'
  import { hienSo, lamTron } from '../lib/tien'
  // Bớt về 0 là bỏ món; bấm vào số để gõ số lẻ.
  let { so, ten, khoa = false, doi, go, class: lop = '' }: { so: number; ten: string; khoa?: boolean; doi: (n: number) => void; go: () => void; class?: string } = $props()
</script>
<div class="flex items-center rounded-lg border border-vien bg-white {lop}">
  <button class="flex h-10 flex-1 basis-9 items-center justify-center text-mo" disabled={khoa} onclick={() => doi(lamTron(Math.max(0, so - 1)))} aria-label="Bớt một {ten}"><Minus size={18} /></button>
  <button class="so h-10 flex-1 basis-8 font-bold" disabled={khoa} onclick={go} aria-label="Sửa số lượng {ten}">{hienSo(so)}</button>
  <button class="flex h-10 flex-1 basis-9 items-center justify-center text-chinh" disabled={khoa} onclick={() => doi(lamTron(so + 1))} aria-label="Thêm một {ten}"><Plus size={18} /></button>
</div>
