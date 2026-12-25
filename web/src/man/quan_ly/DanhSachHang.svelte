<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity'
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down'
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import FileDown from '@lucide/svelte/icons/file-down'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import HopThoai from '../../chung/HopThoai.svelte'
  import LocHang from '../../chung/LocHang.svelte'
  import NhanLoc from '../../chung/NhanLoc.svelte'
  import OTim from '../../chung/OTim.svelte'
  import SapXepHang from '../../chung/SapXepHang.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { di } from '../../lib/duong.svelte'
  import { conMay, hienNgay, homNay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { LOC_TRONG, locHang, type BoLocHang, type SanPham, type SapXep } from '../../lib/loc'
  import { dangLoc, locTrong, taoLoc, tiLeLai } from '../../lib/loc_them'
  import { taiFile } from '../../lib/tai_file'
  import { hienSo, hienTien } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  import { dayTrang } from '../../lib/trang'
  const CO = [10, 20, 50, 100]
  const coCu = (() => { try { const n = Number(localStorage.getItem('so-dong')); return CO.includes(n) ? n : 20 } catch { return 20 } })()
  let loc = $state<BoLocHang>({ ...LOC_TRONG, nhanh: 'het_thay', nguoc: false }), them = $state(locTrong('ban')), moLoc = $state(false), chonTrang = $state(1), moi = $state(coCu), moXuat = $state(false), gui = $state(false), dau: HTMLElement
  const tim = $derived(locHang(hang.ds, loc)), soLoc = $derived(dangLoc(them, 'ban').length)
  const kq = $derived(tim.filter(taoLoc({ ...them, nhom: them.nhom.filter((n) => !n || hang.nhom.includes(n)) }))), so = $derived(Math.max(1, Math.ceil(kq.length / moi))), trang = $derived(Math.min(chonTrang, so)), xem = $derived(kq.slice((trang - 1) * moi, trang * moi))
  $effect(() => { void [loc.chu, loc.sap, loc.nguoc, JSON.stringify(them)]; chonTrang = 1 })
  const sang = (n: number) => { chonTrang = n; dau.scrollIntoView({ block: 'start' }) }
  function doiMoi(n: number) { chonTrang = Math.floor(((trang - 1) * moi) / n) + 1; moi = n; try { localStorage.setItem('so-dong', String(n)) } catch { /* không nhớ cũng không sao */ } }
  // Chọn được qua nhiều trang, đổi bộ lọc vẫn giữ
  const chon = new SvelteSet<string>()
  const theoTen = (ds: SanPham[]) => ds.toSorted((a, b) => a.ten.localeCompare(b.ten, 'vi'))
  const daChon = $derived(theoTen(hang.ds.filter((x) => chon.has(x.id))))
  const soTrangNay = $derived(xem.filter((x) => chon.has(x.id)).length), caTrang = $derived(!!xem.length && soTrangNay === xem.length)
  const chonCaTrang = () => { const bo = caTrang; for (const x of xem) if (bo) chon.delete(x.id); else chon.add(x.id) }
  const coLoc = $derived(!!loc.chu.trim() || soLoc > 0)
  const phanTram = (x: SanPham) => { const n = tiLeLai(x); return n === null ? '' : `${hienSo(Math.round(n * 100))}%` }
  const COT: [string, SapXep | ''][] = [['Tên hàng', 'ten'], ['Mã vạch', ''], ['Giá bán', 'gia'], ['Giá nhập', 'nhap'], ['Lãi', 'lai'], ['Tồn', 'ton'], ['Hạn dùng', 'han'], ['Nhóm', 'nhom']]
  const sapCot = (k: SapXep) => { if (loc.sap === k) loc.nguoc = !loc.nguoc; else { loc.sap = k; loc.nguoc = false } }
  const mauHan = (h: string) => { const c = h ? conMay(h) : 99; return c < 0 ? 'font-semibold text-loi' : c <= 30 ? 'font-semibold text-canh-bao' : '' }
  const KIEU = $derived([
    { ten: 'Toàn bộ sản phẩm', phu: 'Gồm cả món ngừng bán', ds: () => theoTen(hang.ds), n: hang.ds.length },
    ...(coLoc ? [{ ten: 'Kết quả đang lọc', phu: 'Mọi trang của bộ lọc này', ds: () => kq, n: kq.length }] : []),
    { ten: 'Trang này', phu: `Trang ${trang} / ${so}`, ds: () => xem, n: xem.length },
    { ten: 'Các món đã chọn', phu: daChon.length ? 'Các món có dấu tick' : 'Tick ô vuông đầu dòng để chọn', ds: () => daChon, n: daChon.length }
  ])
  // Nạp sẵn lúc mở hộp: iPhone chỉ cho mở bảng Chia sẻ ngay sau khi bấm
  function mo() { moXuat = true; import('../../lib/excel').catch(() => {}); hang.tai().catch(() => {}) }
  async function xuat(ds: SanPham[]) {
    gui = true
    try { const { xuatExcel } = await import('../../lib/excel'); if (await taiFile(xuatExcel(ds), `san-pham-${homNay()}.xlsx`)) { moXuat = false; toast.thanhCong(`Đã xuất ${ds.length} món`) } } catch { toast.loi('Chưa xuất được, cần có mạng rồi thử lại') } finally { gui = false }
  }
</script>
<div class="space-y-3">
  <div class="grid gap-2 md:grid-cols-[2fr_1fr]"><div class="flex gap-2"><div class="flex-1"><OTim bind:giaTri={loc.chu} goi="Tìm tên hoặc mã vạch" /></div><button class="nut-phu relative px-3" onclick={() => (moLoc = true)} aria-label="Bộ lọc"><ListFilter size={20} class="shrink-0 text-chinh" />Lọc{#if soLoc}<span class="so min-w-5 rounded-full bg-chinh px-1 text-center text-xs leading-5 text-white">{soLoc}</span>{/if}</button></div><SapXepHang {loc} /></div>
  <NhanLoc bind:l={them} goc="ban" />
  <div bind:this={dau} class="flex flex-wrap items-center gap-2"><p class="flex flex-1 basis-24 flex-wrap items-center text-mo">{#if daChon.length}<b class="text-chu">Đã chọn {daChon.length}</b><button class="min-h-10 px-2 font-semibold text-chinh" onclick={() => chon.clear()}>Bỏ chọn</button>{:else}{kq.length} món{/if}</p>
    <button class="nut-phu" disabled={!hang.ds.length} onclick={mo}><FileDown size={20} class="shrink-0 text-chinh" />Xuất Excel</button><button class="nut-chinh" onclick={() => di('hang/moi')}>Thêm hàng</button></div>
  {#if !hang.sanSang}<Skeleton />{:else}
    <div class="the overflow-x-auto"><table class="w-full min-w-[52rem] text-left text-base"><thead class="border-b border-vien bg-stone-50 text-mo"><tr><th class="w-12 p-0"><label class="flex size-12 cursor-pointer items-center justify-center"><input type="checkbox" class="size-5 accent-chinh" aria-label="Chọn cả trang" checked={caTrang} indeterminate={soTrangNay > 0 && !caTrang} disabled={!xem.length} onchange={chonCaTrang} /></label></th>{#each COT as [t, k] (t)}<th class="font-semibold whitespace-nowrap {k ? 'p-0' : 'p-3'}" aria-sort={k && loc.sap === k ? (loc.nguoc ? 'descending' : 'ascending') : undefined}>{#if k}<button class="flex min-h-12 w-full items-center gap-1 px-3 {loc.sap === k ? 'text-chinh' : ''}" onclick={() => sapCot(k)}>{t}{#if loc.sap !== k}<ArrowUpDown size={14} class="opacity-40" />{:else if loc.nguoc}<ArrowDown size={14} />{:else}<ArrowUp size={14} />{/if}</button>{:else}{t}{/if}</th>{/each}</tr></thead>
      <tbody class="divide-y divide-vien">{#each xem as x (x.id)}<tr class={chon.has(x.id) ? 'bg-chinh-nhat/60' : 'hover:bg-chinh-nhat/50'}><td class="p-0"><label class="flex size-12 cursor-pointer items-center justify-center"><input type="checkbox" class="size-5 accent-chinh" aria-label="Chọn {x.ten}" checked={chon.has(x.id)} onchange={() => { if (!chon.delete(x.id)) chon.add(x.id) }} /></label></td><td class="p-0"><button class="min-h-12 w-full p-3 text-left font-semibold break-words text-chinh" onclick={() => di(`hang/sua/${x.id}`)}>{x.ten}</button></td><td class="so p-3">{x.barcode}</td><td class="so p-3 font-semibold">{hienTien(x.gia_ban)}</td><td class="so p-3">{x.gia_nhap ? hienTien(x.gia_nhap) : ''}</td><td class="so p-3 {x.gia_nhap && x.gia_ban <= x.gia_nhap ? 'font-semibold text-loi' : ''}">{phanTram(x)}</td><td class="so p-3 whitespace-nowrap">{hienSo(x.ton)} {x.don_vi}</td><td class="so p-3 {mauHan(x.han_dung)}">{hienNgay(x.han_dung)}</td><td class="p-3">{x.nhom}</td></tr>{:else}<tr><td colspan="9" class="p-6 text-mo">Không có hàng nào khớp</td></tr>{/each}</tbody></table></div>
    {#if kq.length}<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <label class="flex items-center gap-2 text-mo">Mỗi trang<select class="o w-20" value={moi} onchange={(e) => doiMoi(Number(e.currentTarget.value))} aria-label="Số món mỗi trang">{#each CO as n (n)}<option value={n}>{n}</option>{/each}</select></label>
      <span class="so text-mo">{(trang - 1) * moi + 1}–{Math.min(trang * moi, kq.length)} trong {kq.length} món</span>
      <nav class="flex w-full flex-wrap items-center justify-center gap-1 sm:w-auto" aria-label="Phân trang"><button class="nut-tron size-10" disabled={trang === 1} onclick={() => sang(trang - 1)} aria-label="Trang trước"><ChevronLeft size={20} /></button>
        {#each dayTrang(trang, so) as n, i (i)}{#if n}<button class="so h-10 min-w-10 rounded-lg px-1 font-semibold {n === trang ? 'bg-chinh text-white' : 'border border-vien bg-white'}" aria-current={n === trang ? 'page' : undefined} aria-label="Trang {n}" onclick={() => sang(n)}>{n}</button>{:else}<span class="px-0.5 text-mo">…</span>{/if}{/each}
        <button class="nut-tron size-10" disabled={trang === so} onclick={() => sang(trang + 1)} aria-label="Trang sau"><ChevronRight size={20} /></button></nav></div>{/if}
  {/if}
</div>
{#if moXuat}<HopThoai tieuDe="Xuất Excel" onDong={() => (moXuat = false)}><div class="space-y-2">{#each KIEU as k (k.ten)}
  <button class="flex min-h-14 w-full items-center gap-3 rounded-xl border border-vien px-3 py-2 text-left" disabled={gui || !k.n} onclick={() => xuat(k.ds())}><span class="flex-1"><span class="block font-semibold">{k.ten}</span><span class="block text-sm text-mo">{k.phu}</span></span><span class="so shrink-0 font-bold text-chinh">{k.n} món</span></button>{/each}</div></HopThoai>{/if}
{#if moLoc}<LocHang bind:l={them} ds={tim} goc="ban" coTrangThai onDong={() => (moLoc = false)} />{/if}
