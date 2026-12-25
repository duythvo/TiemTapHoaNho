<script lang="ts">
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import LayoutGrid from '@lucide/svelte/icons/layout-grid'
  import List from '@lucide/svelte/icons/list'
  import Plus from '@lucide/svelte/icons/plus'
  import Tags from '@lucide/svelte/icons/tags'
  import CuonThem from '../chung/CuonThem.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import LocHang from '../chung/LocHang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import NhanLoc from '../chung/NhanLoc.svelte'
  import OHang from '../chung/OHang.svelte'
  import OTim from '../chung/OTim.svelte'
  import SapXepHang from '../chung/SapXepHang.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import HanDung from './HanDung.svelte'
  import { chuLoi } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { chuHan, conMay } from '../lib/han'
  import { hang } from '../lib/hang.svelte'
  import { LOC_TRONG, locHang, sapHet, type BoLocHang, type Nhanh } from '../lib/loc'
  import { dangLoc, locTrong, taoLoc } from '../lib/loc_them'
  import { mang } from '../lib/mang.svelte'
  import { ngheMayQuet } from '../lib/may_quet'
  import { hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { hien }: { hien: boolean } = $props()
  const luoiCu = (() => { try { return localStorage.getItem('luoi') === '1' } catch { return false } })()
  let loc = $state<BoLocHang>({ ...LOC_TRONG, nguoc: false }), them = $state(locTrong()), moLoc = $state(false), moSap = $state(false), so = $state(40), loi = $state(''), luoi = $state(luoiCu)
  const nhom = $derived(them.nhom.filter((n) => !n || hang.nhom.includes(n))) // nhóm vừa đổi tên hoặc xoá thì bỏ khỏi bộ lọc
  const tim = $derived(locHang(hang.ds, loc)), kq = $derived(tim.filter(taoLoc({ ...them, nhom }))), soLoc = $derived(dangLoc(them).length)
  const soHet = $derived(hang.ds.filter(sapHet).length)
  const TAB: [Nhanh, string][] = [['tat_ca', 'Sản phẩm'], ['gan_han', 'Hạn dùng'], ['sap_het', 'Sắp hết'], ['dang_an', 'Ngừng bán']]
  const dem = (id: Nhanh) => (id === 'gan_han' ? hang.soGanHan : id === 'sap_het' ? soHet : 0)
  $effect(() => { void [loc.chu, loc.nhanh, loc.sap, loc.nguoc, JSON.stringify(them)]; so = 40 })
  $effect(() => {
    if (!hien) return
    return ngheMayQuet((ma) => { const sp = hang.theoBarcode(ma); di(sp ? `hang/nhap/${sp.id}` : `hang/moi?ma=${encodeURIComponent(ma)}`) })
  })
  async function tai() { loi = ''; try { await hang.tai(true); toast.thanhCong('Đã cập nhật') } catch (e) { loi = chuLoi(e); toast.loi('Chưa tải được, đang xem bản lưu trong máy') } }
  function doiKieu() { luoi = !luoi; try { localStorage.setItem('luoi', luoi ? '1' : '0') } catch { /* không nhớ cũng không sao */ } }
</script>
<div class="relative flex h-full flex-col">
  <header class="shrink-0 border-b border-vien bg-white">
    <h1 class="px-3 pt-2 text-xl font-bold">Quản lý hàng hoá</h1>
    <div class="flex overflow-x-auto [scrollbar-width:none]">{#each TAB as [id, ten] (id)}<button class="mt" aria-pressed={loc.nhanh === id} onclick={() => (loc.nhanh = id)}>{ten}{#if dem(id)}<span class="ml-1 min-w-4 rounded-full px-1 text-center text-[10px] leading-4 font-bold {id === 'gan_han' ? 'bg-loi text-white' : 'bg-canh-bao-nen text-canh-bao'}">{dem(id)}</span>{/if}</button>{/each}</div>
    {#if loc.nhanh !== 'gan_han'}
      <div class="flex items-center gap-1 p-2"><OTim bind:giaTri={loc.chu} />
        <button class="nut-tron relative {soLoc ? 'text-chinh' : ''}" onclick={() => (moLoc = true)} aria-label="Bộ lọc"><ListFilter size={22} />{#if soLoc}<span class="absolute top-1 right-0.5 min-w-4 rounded-full bg-chinh px-1 text-center text-[10px] leading-4 font-bold text-white">{soLoc}</span>{/if}</button>
        <button class="nut-tron {loc.sap !== 'ten' || loc.nguoc ? 'text-chinh' : ''}" onclick={() => (moSap = true)} aria-label="Sắp xếp"><ArrowUpDown size={22} /></button>
        <button class="nut-tron" onclick={doiKieu} aria-label={luoi ? 'Xem dạng danh sách' : 'Xem dạng lưới'}>{#if luoi}<List size={22} />{:else}<LayoutGrid size={22} />{/if}</button></div>
      {#if hang.ds.length}<div class="flex gap-2 overflow-x-auto px-2 pb-2 [scrollbar-width:none]"><button class="chip" aria-pressed={!nhom.length} onclick={() => (them.nhom = [])}>Mọi nhóm</button>{#each hang.nhom as n (n)}<button class="chip" aria-pressed={nhom.includes(n)} onclick={() => (them.nhom = nhom.length === 1 && nhom[0] === n ? [] : [n])}>{n}</button>{/each}<button class="chip inline-flex items-center gap-1 text-chinh" onclick={() => di('quan-ly/nhom')}><Tags size={16} />Quản lý nhóm</button></div>{/if}
    {/if}
  </header>
  {#if loc.nhanh === 'gan_han'}<div class="min-h-0 flex-1"><HanDung nhung /></div>
  {:else}
    <KeoTaiLai class="flex-1 pb-20" onTaiLai={tai}>
      {#if !hang.sanSang}
        {#if loi || !mang.coMang}<div class="p-8 text-center"><p class="mb-3 text-loi">Chưa tải được danh sách hàng</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>{:else}<div class="p-2"><Skeleton dong={8} /></div>{/if}
      {:else}
        <div class="flex min-h-10 items-center justify-between px-3 text-mo"><span>Số lượng: <b class="text-chu">{kq.length}</b></span>
          {#if loc.chu || soLoc}<button class="min-h-10 px-2 font-semibold text-chinh" onclick={() => { loc.chu = ''; them = locTrong() }}>Xoá lọc</button>{:else}<button class="min-h-10 px-2 font-semibold text-chinh" onclick={tai}>Tải lại</button>{/if}</div>
        {#if soLoc > nhom.length || nhom.length > 1}<div class="px-3 pb-2"><NhanLoc bind:l={them} /></div>{/if}
        {#if luoi}<div class="grid grid-cols-3 gap-2 px-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">{#each kq.slice(0, so) as sp (sp.id)}<OHang {sp} bam={() => di(`hang/ct/${sp.id}`)} />{/each}</div>
        {:else}<div class="divide-y divide-vien border-y border-vien bg-white">
          {#each kq.slice(0, so) as sp (sp.id)}
            {const con = $derived(sp.han_dung ? conMay(sp.han_dung) : null)}
            <button class="flex w-full items-center gap-3 px-3 py-2 text-left" onclick={() => di(`hang/ct/${sp.id}`)}><Hinh {sp} co="size-13" />
              <span class="flex-1"><span class="line-clamp-2 leading-snug break-words">{sp.ten}</span><span class="so block font-bold text-chinh">{hienTien(sp.gia_ban)}</span></span>
              <span class="max-w-[38%] shrink-0 text-right text-sm"><span class="block {sapHet(sp) ? 'text-canh-bao' : 'text-mo'}">Còn {hienSo(sp.ton)} {sp.don_vi}</span>{#if con !== null && con <= 30}<span class="block font-semibold {con < 0 ? 'text-loi' : 'text-canh-bao'}">{chuHan(con)}</span>{/if}</span></button>
          {/each}</div>{/if}
        {#if !kq.length}<p class="p-8 text-center text-mo">{hang.ds.length ? 'Không có hàng nào ở đây' : 'Chưa có hàng nào. Bấm Quét hoặc dấu + để thêm.'}</p>{/if}
        <CuonThem conNua={so < kq.length} taiThem={() => (so += 40)} />
      {/if}
    </KeoTaiLai>
    <button class="absolute right-4 bottom-6 flex size-14 items-center justify-center rounded-full bg-chinh text-white shadow-lg active:scale-95" disabled={!mang.coMang} onclick={() => di('hang/moi')} aria-label="Thêm hàng mới"><Plus size={28} /></button>
  {/if}
</div>
{#if moLoc}<LocHang bind:l={them} ds={tim} onDong={() => (moLoc = false)} />{/if}
{#if moSap}<HopThoai tieuDe="Sắp xếp" onDong={() => (moSap = false)}><SapXepHang {loc} /><button class="nut-chinh mt-3 w-full" onclick={() => (moSap = false)}>Xong</button></HopThoai>{/if}
