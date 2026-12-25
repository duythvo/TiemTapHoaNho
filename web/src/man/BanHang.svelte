<script lang="ts">
  import { untrack } from 'svelte'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import NotepadText from '@lucide/svelte/icons/notepad-text'
  import QrCode from '@lucide/svelte/icons/qr-code'
  import RefreshCw from '@lucide/svelte/icons/refresh-cw'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import ChinhSo from '../chung/ChinhSo.svelte'
  import CuonThem from '../chung/CuonThem.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OHang from '../chung/OHang.svelte'
  import OTim from '../chung/OTim.svelte'
  import SuaSo from '../chung/SuaSo.svelte'
  import { chuLoi, mo, pb } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { gio } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import { LOC_TRONG, locHang, type SanPham } from '../lib/loc'
  import { ngheMayQuet } from '../lib/may_quet'
  import { hienQR } from '../lib/qr.svelte'
  import { hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { hien }: { hien: boolean } = $props()

  let chu = $state(''), nhom = $state(''), so = $state(30), hoiXoa = $state(false), soNhap = $state(0), sua = $state<SanPham | null>(null), dangTai = $state(false)
  const kq = $derived(locHang(hang.ds, { ...LOC_TRONG, chu, nhom }))
  $effect(() => { void [chu, nhom]; so = 30 })

  async function demNhap() {
    try { soNhap = (await pb.collection('don_nhap').getList(1, 1, { fields: 'id', ...mo })).totalItems } catch { /* giữ số cũ */ }
  }
  $effect(() => {
    if (!hien) return
    untrack(demNhap)
    const lai = () => { if (!document.hidden) demNhap() }
    document.addEventListener('visibilitychange', lai)
    const bo = ngheMayQuet((ma) => {
      const sp = hang.theoBarcode(ma)
      if (!sp) toast.loi('Không có hàng mang mã ' + ma)
      else if (!sp.dang_ban) toast.loi(`${sp.ten} đang ẩn, vào Hàng hoá để bán lại`)
      else { them(sp); toast.thanhCong(`Đã thêm ${sp.ten}`) }
    })
    return () => { bo(); document.removeEventListener('visibilitychange', lai) }
  })
  function them(sp: SanPham) {
    if (!gio.t.dong.length) hang.tai().catch(() => {}) // bắt đầu đơn mới: lấy giá mới nhất
    if (!gio.them(sp)) toast.loi('Đơn trước chưa rõ đã lưu chưa, mở đơn bấm Gửi lại trước đã')
  }
  async function tai() {
    dangTai = true
    try { await Promise.all([hang.tai(true), demNhap()]); toast.thanhCong('Đã cập nhật giá') } catch (e) { toast.loi(chuLoi(e)) } finally { dangTai = false }
  }
</script>

<div class="flex h-full flex-col">
  <header class="shrink-0 border-b border-vien bg-white px-2 pt-1 pb-2">
    <div class="flex items-center"><h1 class="flex-1 truncate pl-1 text-xl font-bold">Bán hàng</h1>
      <button class="nut-tron" onclick={tai} disabled={dangTai} aria-label="Tải lại giá"><RefreshCw size={22} class={dangTai ? 'animate-spin' : ''} /></button>
      <button class="nut-tron" onclick={() => hienQR(gio.tong)} aria-label="Mã QR nhận tiền"><QrCode size={22} /></button>
      <button class="nut-tron relative" onclick={() => di('ban/nhap')} aria-label="Đơn nháp ({soNhap})"><NotepadText size={22} />{#if soNhap}<span class="absolute top-1 right-0.5 min-w-4 rounded-full bg-loi px-1 text-center text-[10px] leading-4 font-bold text-white">{soNhap}</span>{/if}</button>
      {#if gio.t.dong.length && !gio.khoaSua}<button class="nut-tron text-loi" onclick={() => (hoiXoa = true)} aria-label="Bỏ đơn này"><Trash2 size={22} /></button>{/if}
    </div>
    <OTim bind:giaTri={chu} />
    {#if hang.nhom.length}<div class="mt-2 flex gap-2 overflow-x-auto [scrollbar-width:none]">
      <button class="chip" aria-pressed={!nhom} onclick={() => (nhom = '')}>Tất cả</button>{#each hang.nhom as n (n)}<button class="chip" aria-pressed={nhom === n} onclick={() => (nhom = nhom === n ? '' : n)}>{n}</button>{/each}</div>{/if}
  </header>
  <KeoTaiLai class="flex-1 p-2 pb-6" onTaiLai={tai}>
    {#if !hang.sanSang}
      <div class="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6" aria-busy="true" aria-label="Đang tải">{#each { length: 12 }, i (i)}<div class="animate-pulse overflow-hidden rounded-xl border border-vien bg-white"><div class="aspect-square bg-stone-200"></div><div class="space-y-2 p-2"><div class="h-3 rounded bg-stone-200"></div><div class="h-3 w-1/2 rounded bg-stone-200"></div></div></div>{/each}</div>
    {:else}
      <div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
        {#each kq.slice(0, so) as sp (sp.id)}
          {const sl = $derived(gio.soLuong.get(sp.id))}
          <OHang {sp} chon={sl !== undefined} bam={() => them(sp)}>
            {#if sl !== undefined}<ChinhSo so={sl} ten={sp.ten} khoa={gio.khoaSua} class="shadow-md" doi={(n) => gio.sua(sp.id, { so_luong: n })} go={() => (sua = sp)} />{/if}
          </OHang>
        {/each}
      </div>
      {#if !kq.length}<p class="p-8 text-center text-mo">{chu || nhom ? 'Không có hàng nào khớp' : 'Chưa có hàng nào. Vào Hàng hoá để thêm.'}</p>{/if}
      <CuonThem conNua={so < kq.length} taiThem={() => (so += 30)} />
    {/if}
  </KeoTaiLai>
  {#if gio.t.dong.length}
    <div class="shrink-0 bg-nen px-2 pt-2 pb-7"><button class="flex min-h-13 w-full items-center gap-2 rounded-xl px-4 text-lg font-semibold text-white {gio.t.cho ? 'bg-canh-bao' : 'bg-chinh'}" onclick={() => di('ban/xac-nhan')} aria-label="Xem đơn">
      {#if gio.t.cho}<span class="flex-1 text-left">Đơn chưa rõ đã lưu, bấm để xem</span>{:else}<span>Số món</span><span class="min-w-6 rounded-full bg-loi px-1.5 text-center text-base leading-6">{gio.t.dong.length}</span><span class="so ml-auto">{hienTien(gio.tong)}</span>{/if}<ChevronRight size={22} class="shrink-0" /></button></div>
  {/if}
</div>
{#if sua}<SuaSo tieuDe="Số lượng" kieu="so" dau={gio.soLuong.get(sua.id) ?? 1} onDong={() => (sua = null)} onXong={(n) => { gio.sua(sua!.id, { so_luong: n }); sua = null }} />{/if}
{#if hoiXoa}
  <HopThoai tieuDe="Bỏ đơn đang bán?" onDong={() => (hoiXoa = false)}>
    <p class="mb-3">{gio.t.nhap ? 'Đơn nháp đã lưu vẫn còn.' : `${gio.t.dong.length} món đã chọn sẽ bị bỏ ra.`}</p>
    <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiXoa = false)}>Không</button><button class="nut-loi" onclick={() => { gio.lamMoi(); hoiXoa = false }}>Bỏ đơn</button></div>
  </HopThoai>
{/if}
