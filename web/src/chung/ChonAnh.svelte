<script lang="ts">
  import Camera from '@lucide/svelte/icons/camera'
  import ImageIcon from '@lucide/svelte/icons/image'
  import X from '@lucide/svelte/icons/x'
  import HopThoai from './HopThoai.svelte'
  import { anh } from '../lib/hang.svelte'
  import { thuNho } from '../lib/anh'
  import type { SanPham } from '../lib/loc'
  import { toast } from '../lib/toast'
  // xoa: bỏ ảnh đang lưu; nơi gọi không truyền thì chỉ bỏ được ảnh vừa chọn
  let { sp, tep = $bindable(null), xoa = $bindable(), chiXem = false }: { sp?: SanPham; tep?: Blob | null; xoa?: boolean; chiXem?: boolean } = $props()
  let xem = $state(''), dang = $state(false), to = $state(false)
  $effect(() => { if (!tep) { xem = ''; return } const u = URL.createObjectURL(tep); xem = u; return () => URL.revokeObjectURL(u) })
  async function chon(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
    if (!f) return
    dang = true
    try { tep = await thuNho(f) } catch { toast.loi('Không đọc được ảnh này') } finally { dang = false }
  }
  const cu = $derived(!!sp?.hinh && !xoa), nguon = $derived(xem || (cu ? anh(sp!) : ''))
  const O = 'flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-stone-400 text-sm has-focus-visible:border-chinh'
</script>
<div class="flex flex-wrap items-center gap-2">
  {#if !chiXem}<label class={O}><ImageIcon size={24} class="text-chinh" />{nguon ? 'Đổi ảnh' : 'Thêm ảnh'}<input type="file" accept="image/*" class="sr-only" onchange={chon} /></label>
  <label class={O}><Camera size={24} class="text-chinh" />{dang ? 'Đang xử lý…' : 'Chụp ảnh'}<input type="file" accept="image/*" capture="environment" class="sr-only" onchange={chon} /></label>{/if}
  {#if nguon}
    <div class="o-hang relative size-24"><button type="button" class="size-full" onclick={() => (to = true)} aria-label="Xem ảnh to"><img src={nguon} alt="Ảnh hàng" class="size-full rounded-xl border border-vien bg-white object-cover" /></button>
      {#if !chiXem && (tep || xoa !== undefined)}<button type="button" class="absolute -top-2 -right-2 flex size-9 items-center justify-center" onclick={() => { if (tep) tep = null; else xoa = true }} aria-label={tep ? 'Bỏ ảnh vừa chọn' : 'Xoá ảnh'}><span class="flex size-6 items-center justify-center rounded-full bg-black/65 text-white"><X size={14} /></span></button>{/if}</div>
  {/if}
</div>
{#if to && nguon}<HopThoai tieuDe={sp?.ten ?? 'Ảnh hàng'} onDong={() => (to = false)}><img src={xem || anh(sp!, false)} alt="" class="mx-auto max-h-[70dvh] w-full object-contain" /></HopThoai>{/if}
