<script lang="ts">
  import CalendarClock from '@lucide/svelte/icons/calendar-clock'
  import ClipboardCheck from '@lucide/svelte/icons/clipboard-check'
  import Plus from '@lucide/svelte/icons/plus'
  import ScanBarcode from '@lucide/svelte/icons/scan-barcode'
  import CuonThem from '../chung/CuonThem.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OTim from '../chung/OTim.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { chuHan, conMay } from '../lib/han'
  import { hang } from '../lib/hang.svelte'
  import { LOC_TRONG, locHang, sapHet, type BoLocHang, type Nhanh } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { ngheMayQuet } from '../lib/may_quet'
  import { hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { hien }: { hien: boolean } = $props()
  let loc = $state<BoLocHang>({ ...LOC_TRONG }), so = $state(40), loi = $state('')
  const kq = $derived(locHang(hang.ds, loc))
  const dangLoc = $derived(loc.chu || loc.nhanh !== 'tat_ca' || loc.nhom)
  const NHANH: [Nhanh, string][] = [['tat_ca', 'Tất cả'], ['sap_het', 'Sắp hết'], ['gan_han', 'Gần hết hạn'], ['dang_an', 'Đang ẩn']]
  $effect(() => { void [loc.chu, loc.nhanh, loc.nhom, loc.sap]; so = 40 })
  $effect(() => {
    if (!hien) return
    return ngheMayQuet((ma) => { const sp = hang.theoBarcode(ma); di(sp ? `hang/nhap/${sp.id}` : `hang/moi?ma=${encodeURIComponent(ma)}`) })
  })
  async function tai() { loi = ''; try { await hang.tai(true); toast.thanhCong('Đã cập nhật') } catch (e) { loi = chuLoi(e); toast.loi('Chưa tải được, đang xem bản lưu trong máy') } }
</script>
<div class="flex h-full flex-col">
  <header class="shrink-0 space-y-2 border-b border-vien bg-white p-2">
    <div class="grid grid-cols-2 gap-2">
      <button class="nut-chinh" disabled={!mang.coMang} onclick={() => di('hang/quet')}><ScanBarcode class="shrink-0" />Quét nhập hàng</button>
      <button class="nut {hang.soGanHan ? 'bg-canh-bao-nen text-canh-bao' : 'border border-vien bg-white'}" onclick={() => di('hang/han')}><CalendarClock class="shrink-0" />Hạn dùng{hang.soGanHan ? ` (${hang.soGanHan})` : ''}</button>
    </div>
    <div class="flex gap-2"><OTim bind:giaTri={loc.chu} />
      <button class="nut-phu px-3" onclick={() => di('hang/quet-kiem')} aria-label="Quét kiểm kho"><ClipboardCheck /></button>
      <button class="nut-phu px-3" disabled={!mang.coMang} onclick={() => di('hang/moi')} aria-label="Thêm hàng mới"><Plus /></button></div>
    <div class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {#each NHANH as [id, ten] (id)}
        <button onclick={() => (loc.nhanh = id)} aria-pressed={loc.nhanh === id} class="min-h-11 shrink-0 rounded-full border px-4 text-base font-medium {loc.nhanh === id ? 'border-chinh bg-chinh text-white' : 'border-vien bg-white'}">{ten}</button>
      {/each}
    </div>
    <div class="grid grid-cols-2 gap-2">
      <select class="o truncate text-base" bind:value={loc.nhom} aria-label="Nhóm hàng"><option value="">Mọi nhóm</option>{#each hang.nhom as n (n)}<option value={n}>{n}</option>{/each}</select>
      <select class="o truncate text-base" bind:value={loc.sap} aria-label="Sắp xếp"><option value="ten">Theo tên</option><option value="gia">Giá thấp trước</option><option value="ton">Tồn ít trước</option><option value="moi">Mới sửa trước</option></select>
    </div>
  </header>
  <KeoTaiLai class="flex-1 px-2 pb-4" onTaiLai={tai}>
    {#if !hang.sanSang}
      {#if loi || !mang.coMang}<div class="p-8 text-center"><p class="mb-3 text-loi">Chưa tải được danh sách hàng</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>{:else}<div class="pt-2"><Skeleton dong={8} /></div>{/if}
    {:else}
      <div class="flex min-h-12 items-center justify-between px-1 text-base text-mo"><span>{kq.length} món</span>
        {#if dangLoc}<button class="min-h-11 px-2 font-semibold text-chinh" onclick={() => (loc = { ...LOC_TRONG, sap: loc.sap })}>Xoá lọc</button>{:else}<button class="min-h-11 px-2 font-semibold text-chinh" onclick={tai}>Tải lại</button>{/if}</div>
      <div class="space-y-2">
        {#each kq.slice(0, so) as sp (sp.id)}
          {const con = $derived(sp.han_dung ? conMay(sp.han_dung) : null)}
          <button class="the flex w-full items-center gap-3 p-2 text-left" onclick={() => di(`hang/ct/${sp.id}`)}>
            <Hinh {sp} />
            <span class="flex-1"><span class="line-clamp-2 font-semibold break-words">{sp.ten}</span>
              <span class="block text-base {sapHet(sp) ? 'text-canh-bao' : 'text-mo'}">Còn khoảng {hienSo(sp.ton)} {sp.don_vi}</span>
              {#if con !== null && con <= 30}<span class="block text-base font-semibold {con < 0 ? 'text-loi' : 'text-canh-bao'}">{chuHan(con)}</span>{/if}</span>
            <span class="so shrink-0 text-lg font-bold text-chinh">{hienTien(sp.gia_ban)}</span>
          </button>
        {:else}<p class="p-8 text-center text-mo">{dangLoc ? 'Không có hàng nào khớp bộ lọc' : 'Chưa có hàng nào. Bấm Quét nhập hàng để thêm.'}</p>{/each}
      </div>
      <CuonThem conNua={so < kq.length} taiThem={() => (so += 40)} />
    {/if}
  </KeoTaiLai>
</div>
