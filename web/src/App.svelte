<script lang="ts">
  import { untrack } from 'svelte'
  import ShoppingCart from '@lucide/svelte/icons/shopping-cart'
  import Package from '@lucide/svelte/icons/package'
  import ReceiptText from '@lucide/svelte/icons/receipt-text'
  import ScanBarcode from '@lucide/svelte/icons/scan-barcode'
  import ChartColumn from '@lucide/svelte/icons/chart-column'
  import { Toaster } from 'svelte-sonner'
  import { useRegisterSW } from 'virtual:pwa-register/svelte'
  import ThanhTren from './chung/ThanhTren.svelte'
  import { giuDangNhap } from './lib/api'
  import { vaoAdmin } from './lib/admin'
  import MaQR from './chung/MaQR.svelte'
  import { qr } from './lib/qr.svelte'
  import { banMoi, DUONG_MOI, theoDoiBanMoi, vuaTaiMoi } from './lib/ban_moi.svelte'
  import { di, duong, thay, type Trang } from './lib/duong.svelte'
  import { gio } from './lib/gio.svelte'
  import { hang } from './lib/hang.svelte'
  import { mang, phien } from './lib/mang.svelte'
  import { layBoQuet } from './lib/quet'
  import BanHang from './man/BanHang.svelte'
  import DangNhap from './man/DangNhap.svelte'
  import HangHoa from './man/HangHoa.svelte'
  import HoaDon from './man/HoaDon.svelte'
  import LopPhu from './man/LopPhu.svelte'

  const { needRefresh, updateServiceWorker } = useRegisterSW({ onRegisteredSW: (_, r) => theoDoiBanMoi(r) })
  // Vừa tải thẳng bản mới từ mạng thì bỏ luôn bản cũ, không hỏi thêm lần nữa
  $effect(() => { if (vuaTaiMoi && $needRefresh) updateServiceWorker(true) })
  const laAdmin = $derived(!!phien.nguoi?.la_admin)
  const tab = $derived((laAdmin && duong.phan[0] === 'admin') || ['ban', 'hang', 'hoa-don', 'quan-ly'].includes(duong.phan[0]) ? duong.phan[0] : 'ban')
  const TAB = [{ id: 'ban', ten: 'Bán hàng', Icon: ShoppingCart }, { id: 'hang', ten: 'Hàng hoá', Icon: Package }, null, { id: 'hoa-don', ten: 'Đơn hàng', Icon: ReceiptText }, { id: 'quan-ly', ten: 'Quản lý', Icon: ChartColumn }]
  const laPhu = (t: Trang) => t.phan.length > 1 && t.phan[0] !== 'admin' // các mục admin là một màn, không chồng lên nhau
  const phu = $derived(laPhu(duong.tren))
  // Trang đã đi qua vẫn nằm bên dưới; màn quét thì gỡ ra để tắt camera
  const lop = $derived(duong.ngan.filter(laPhu).slice(-6).filter((t) => t === duong.tren || !t.phan[1].startsWith('quet')))
  let daMo = $state<Record<string, boolean>>({})
  $effect(() => { const t = tab; untrack(() => (daMo[t] = true)) }) // tab đã mở thì giữ nguyên bộ lọc và vị trí cuộn

  let xong = $state(false)
  Promise.all([hang.napMay(), gio.napMay()]).finally(() => { if (!location.hash) vaoAdmin(); xong = true })
  const idNguoi = $derived(phien.nguoi?.id)
  $effect(() => {
    if (!idNguoi || !xong) return
    untrack(() => { giuDangNhap(); hang.tai().catch(() => {}) })
    const nghi = setTimeout(() => layBoQuet().catch(() => {}), 2500) // nạp sẵn bộ quét
    const lai = () => { if (!document.hidden) { giuDangNhap(); hang.tai().catch(() => {}) } }
    document.addEventListener('visibilitychange', lai)
    return () => { clearTimeout(nghi); document.removeEventListener('visibilitychange', lai) }
  })
</script>
<Toaster position="top-center" richColors closeButton offset={{ top: 'calc(env(safe-area-inset-top) + 64px)' }} mobileOffset={{ top: 'calc(env(safe-area-inset-top) + 64px)' }} toastOptions={{ style: 'font-size:1rem' }} />
<div class="flex h-dvh flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
  <ThanhTren />
  {#if $needRefresh || banMoi.ket}
    <button class="bg-chinh-nhat px-3 py-2 text-base font-semibold text-chinh-dam" onclick={() => ($needRefresh ? updateServiceWorker(true) : location.assign(DUONG_MOI))}>Có bản mới. Bấm để cập nhật</button>
  {/if}
  {#if !phien.nguoi}
    <DangNhap />
  {:else if xong}
    <!-- Trang mở chồng phủ lên cả thanh dưới. Thanh dưới luôn chiếm chỗ, nếu không danh sách đang lướt sẽ bị xê dịch -->
    <main class="relative flex min-h-0 flex-1 flex-col">
      <div class="relative min-h-0 flex-1">
      {#each [['ban', BanHang], ['hang', HangHoa], ['hoa-don', HoaDon]] as const as [id, Man] (id)}
        {#if daMo[id] || tab === id}
          <div class="absolute inset-0 {tab === id && !phu ? '' : 'invisible'}" inert={tab !== id || phu}><Man hien={tab === id && !phu} /></div>
        {/if}
      {/each}
      {#if daMo['quan-ly'] || tab === 'quan-ly'}
        {const hien = $derived(tab === 'quan-ly' && !phu)}
        <div class="absolute inset-0 {hien ? '' : 'invisible'}" inert={!hien}>{#await import('./man/quan_ly/QuanLy.svelte') then m}<m.default />{:catch}<p class="p-6 text-center">Cần có mạng để mở trang Quản lý.</p>{/await}</div>
      {/if}
      {#if laAdmin && (daMo['admin'] || tab === 'admin')}
        {const hien = $derived(tab === 'admin')}
        <div class="absolute inset-0 {hien ? '' : 'invisible'}" inert={!hien}>{#await import('./man/admin/Admin.svelte') then m}<m.default {hien} muc={duong.ngan.findLast((t) => t.phan[0] === 'admin')?.phan[1]} />{:catch}<p class="p-6 text-center">Cần có mạng để mở trang quản trị.</p>{/await}</div>
      {/if}
      </div>
      <nav inert={phu} class="relative z-10 {tab === 'admin' ? 'hidden' : 'grid'} shrink-0 grid-cols-5 border-t border-vien bg-white pb-[env(safe-area-inset-bottom)]" aria-label="Các mục chính">
        {#each TAB as t (t?.id)}
          {#if t}
            <button onclick={() => thay(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              class="flex min-h-14 flex-col items-center justify-center gap-0.5 text-sm font-medium {tab === t.id ? 'text-chinh' : 'text-mo'}">
              <span class="relative px-3"><t.Icon size={22} />
                {#if t.id === 'hang' && hang.soGanHan}<span class="absolute -top-1.5 right-0 min-w-4 rounded-full bg-loi px-1 text-center text-[10px] leading-4 font-bold text-white" aria-label="{hang.soGanHan} món gần hết hạn">{hang.soGanHan}</span>{/if}
                {#if t.id === 'ban' && gio.t.dong.length}<span class="absolute -top-1.5 right-0 min-w-4 rounded-full bg-chinh px-1 text-center text-[10px] leading-4 font-bold text-white">{gio.t.dong.length}</span>{/if}
              </span>{t.ten}
            </button>
          {:else}
            <button class="flex flex-col items-center justify-end pb-1 text-sm font-semibold text-chinh" onclick={() => di(tab === 'hang' ? 'hang/quet' : 'ban/quet')} aria-label="Quét mã vạch">
              <span class="-mt-6 flex size-14 items-center justify-center rounded-full border-4 border-white bg-chinh text-white shadow-md active:scale-95"><ScanBarcode size={28} /></span>Quét
            </button>
          {/if}
        {/each}
      </nav>
      {#each lop as t (t.id)}
        {const hien = $derived(t === duong.tren)}
        <div class="absolute inset-0 z-20 bg-nen {hien ? '' : 'invisible'}" inert={!hien}><LopPhu trang={t} {hien} /></div>
      {/each}
    </main>
  {/if}
</div>
{#if qr.mo}<MaQR />{/if}
