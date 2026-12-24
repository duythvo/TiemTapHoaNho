<script lang="ts">
  import Camera from '@lucide/svelte/icons/camera'
  import ImageIcon from '@lucide/svelte/icons/image'
  import { anh } from '../lib/hang.svelte'
  import { thuNho } from '../lib/anh'
  import type { SanPham } from '../lib/loc'
  import { toast } from '../lib/toast'
  let { sp, tep = $bindable(null) }: { sp?: SanPham; tep?: Blob | null } = $props()
  let xem = $state(''), dang = $state(false)
  $effect(() => { if (!tep) { xem = ''; return } const u = URL.createObjectURL(tep); xem = u; return () => URL.revokeObjectURL(u) })
  async function chon(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
    if (!f) return
    dang = true
    try { tep = await thuNho(f) } catch { toast.loi('Không đọc được ảnh này') } finally { dang = false }
  }
  const nguon = $derived(xem || (sp ? anh(sp) : ''))
</script>
<div class="flex items-center gap-3">
  {#if nguon}<img src={nguon} alt="Ảnh hàng" class="size-28 shrink-0 rounded-xl border border-vien bg-white object-cover" />
  {:else}<div class="flex size-28 shrink-0 items-center justify-center rounded-xl bg-chinh-nhat text-chinh"><Camera size={40} /></div>{/if}
  <div class="flex flex-1 flex-col gap-2">
    <label class="nut-chinh cursor-pointer"><Camera size={20} class="shrink-0" />{dang ? 'Đang xử lý…' : 'Chụp ảnh'}<input type="file" accept="image/*" capture="environment" class="sr-only" onchange={chon} /></label>
    <label class="nut-phu cursor-pointer text-base"><ImageIcon size={20} class="shrink-0" />Chọn từ máy<input type="file" accept="image/*" class="sr-only" onchange={chon} /></label>
  </div>
</div>
