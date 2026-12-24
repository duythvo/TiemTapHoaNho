<script lang="ts">
  import { untrack } from 'svelte'
  import ShoppingCart from '@lucide/svelte/icons/shopping-cart'
  import Package from '@lucide/svelte/icons/package'
  import ReceiptText from '@lucide/svelte/icons/receipt-text'
  import { Toaster } from 'svelte-sonner'
  import { useRegisterSW } from 'virtual:pwa-register/svelte'
  import ThanhTren from './chung/ThanhTren.svelte'
  import { giuDangNhap } from './lib/api'
  import { duong, thay } from './lib/duong.svelte'
  import { gio } from './lib/gio.svelte'
  import { hang } from './lib/hang.svelte'
  import { mang, phien } from './lib/mang.svelte'
  import { layBoQuet } from './lib/quet'
  import BanHang from './man/BanHang.svelte'
  import DangNhap from './man/DangNhap.svelte'
  import HangHoa from './man/HangHoa.svelte'
  import HoaDon from './man/HoaDon.svelte'
  import LopPhu from './man/LopPhu.svelte'

  const { needRefresh, updateServiceWorker } = useRegisterSW()
  const tab = $derived(['ban', 'hang', 'hoa-don', 'quan-ly'].includes(duong.phan[0]) ? duong.phan[0] : 'ban')
  const TAB = [{ id: 'ban', ten: 'Bán hàng', Icon: ShoppingCart }, { id: 'hang', ten: 'Hàng hoá', Icon: Package }, { id: 'hoa-don', ten: 'Hoá đơn', Icon: ReceiptText }]
  let daMo = $state<Record<string, boolean>>({})
  $effect(() => { const t = tab; untrack(() => (daMo[t] = true)) }) // tab đã mở thì giữ nguyên bộ lọc và vị trí cuộn

  let xong = $state(false)
  Promise.all([hang.napMay(), gio.napMay()]).finally(() => (xong = true))
  const idNguoi = $derived(phien.nguoi?.id)
  $effect(() => {
    if (!idNguoi || !xong) return
    untrack(() => { giuDangNhap(); hang.tai().catch(() => {}) })
    const nghi = setTimeout(() => layBoQuet().catch(() => {}), 2500) // nạp sẵn bộ quét
    const lai = () => { if (!document.hidden) hang.tai().catch(() => {}) }
    document.addEventListener('visibilitychange', lai)
    return () => { clearTimeout(nghi); document.removeEventListener('visibilitychange', lai) }
  })
</script>
<Toaster position="top-center" richColors closeButton offset={{ top: 'calc(env(safe-area-inset-top) + 64px)' }} mobileOffset={{ top: 'calc(env(safe-area-inset-top) + 64px)' }} toastOptions={{ style: 'font-size:1rem' }} />
<div class="flex h-dvh flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
  <ThanhTren />
  {#if $needRefresh}
    <button class="bg-chinh-nhat px-3 py-2 text-base font-semibold text-chinh-dam" onclick={() => updateServiceWorker(true)}>Có bản mới. Bấm để cập nhật</button>
  {/if}
  {#if !phien.nguoi}
    <DangNhap />
  {:else if xong}
    <main class="relative min-h-0 flex-1">
      {#each [['ban', BanHang], ['hang', HangHoa], ['hoa-don', HoaDon]] as const as [id, Man] (id)}
        {#if daMo[id] || tab === id}
          <div class="absolute inset-0 {tab === id && duong.phan.length < 2 ? '' : 'invisible'}" inert={tab !== id || duong.phan.length > 1}><Man hien={tab === id && duong.phan.length < 2} /></div>
        {/if}
      {/each}
      {#if tab === 'quan-ly'}
        {#await import('./man/quan_ly/QuanLy.svelte') then m}<div class="absolute inset-0"><m.default /></div>
        {:catch}<p class="p-6 text-center">Cần có mạng để mở trang Quản lý.</p>{/await}
      {/if}
      {#if duong.phan.length > 1 && tab !== 'quan-ly'}<div class="absolute inset-0 z-10 bg-nen"><LopPhu /></div>{/if}
    </main>
    {#if duong.phan.length < 2 && tab !== 'quan-ly'}
      <nav class="grid shrink-0 grid-cols-3 border-t border-vien bg-white pb-[env(safe-area-inset-bottom)]" aria-label="Các mục chính">
        {#each TAB as t (t.id)}
          <button onclick={() => thay(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            class="flex min-h-16 flex-col items-center justify-center gap-0.5 text-base font-semibold {tab === t.id ? 'text-chinh' : 'text-mo'}">
            <span class="relative rounded-full px-4 py-0.5 {tab === t.id ? 'bg-chinh-nhat' : ''}"><t.Icon />
              {#if t.id === 'hang' && hang.soGanHan}<span class="absolute -top-1 right-0 min-w-5 rounded-full bg-loi px-1 text-center text-xs leading-5 text-white" aria-label="{hang.soGanHan} món gần hết hạn">{hang.soGanHan}</span>{/if}
              {#if t.id === 'ban' && gio.t.dong.length}<span class="absolute -top-1 right-0 min-w-5 rounded-full bg-chinh px-1 text-center text-xs leading-5 text-white">{gio.t.dong.length}</span>{/if}
            </span>{t.ten}
          </button>
        {/each}
      </nav>
    {/if}
  {/if}
</div>
