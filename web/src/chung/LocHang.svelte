<script lang="ts">
  import ChonNgay from './ChonNgay.svelte'
  import HopThoai from './HopThoai.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { dangLoc, locTrong, taoLoc, TEN, type LocThem, type Thieu } from '../lib/loc_them'
  import { docTien, hienTien } from '../lib/tien'
  // ds: hàng trước khi lọc chi tiết. goc: tình trạng mặc định. coTrangThai: trang Hàng hoá đã có tab riêng cho việc này.
  let { l = $bindable(), ds, goc = '', coTrangThai = false, onDong }: { l: LocThem; ds: SanPham[]; goc?: LocThem['trangThai']; coTrangThai?: boolean; onDong: () => void } = $props()
  // Số bên cạnh mỗi lựa chọn: chọn nó thì còn bao nhiêu món, tính cả các mục khác đang lọc
  const dem = (o: Partial<LocThem>) => ds.filter(taoLoc({ ...l, ...o })).length
  const doi = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x])
  const MUC = $derived([...(coTrangThai ? [['trangThai', 'Tình trạng'] as const] : []), ['han', 'Hạn dùng'] as const, ['ton', 'Tồn kho'] as const, ['lai', 'Lãi'] as const])
</script>
{#snippet nut(ten: string, bat: boolean, n: number, bam: () => void)}
  <button type="button" class="chip max-w-full {!n && !bat ? 'opacity-45' : ''}" aria-pressed={bat} onclick={bam}><span class="inline-flex max-w-full items-center gap-1"><span class="truncate">{ten}</span><span class="so text-xs {bat ? '' : 'text-mo'}">{n}</span></span></button>
{/snippet}
<HopThoai tieuDe="Lọc hàng" {onDong}><div class="space-y-4">
  <div role="group" aria-label="Nhóm hàng"><p class="nhan">Nhóm hàng (chọn được nhiều)</p><div class="flex flex-wrap gap-2">
    {#each [...hang.nhom, ''] as n (n)}{@render nut(n || 'Chưa có nhóm', l.nhom.includes(n), dem({ nhom: [n] }), () => (l.nhom = doi(l.nhom, n)))}{/each}</div></div>
  {#each MUC as [k, ten] (k)}
    <div role="group" aria-label={ten}><p class="nhan">{ten}</p><div class="flex flex-wrap gap-2">
      {#each Object.entries(TEN[k]) as [id, t] (id)}{@render nut(t, l[k] === id, dem({ [k]: id }), () => (l = { ...l, [k]: id }))}{/each}</div>
      {#if k === 'han' && l.han === 'chon'}<div class="mt-3"><ChonNgay bind:tu={l.hanTu} bind:den={l.hanDen} moiNgay /></div>{/if}</div>
  {/each}
  <div role="group" aria-label="Giá bán"><div class="grid grid-cols-2 gap-2">
    {#each [['giaTu', 'Giá bán từ'], ['giaDen', 'Giá bán đến']] as const as [k, ten] (k)}<div><label class="nhan" for="loc-{k}">{ten}</label><input id="loc-{k}" class="o so" inputmode="numeric" autocomplete="off" bind:value={l[k]} />{#if docTien(l[k])}<p class="so mt-1 text-sm text-mo">{hienTien(docTien(l[k])!)}</p>{/if}</div>{/each}</div></div>
  <div role="group" aria-label="Còn thiếu"><p class="nhan">Còn thiếu thông tin</p><div class="flex flex-wrap gap-2">
    {#each Object.entries(TEN.thieu) as [id, t] (id)}{@render nut(t, l.thieu.includes(id as Thieu), dem({ thieu: [id as Thieu] }), () => (l.thieu = doi(l.thieu, id as Thieu)))}{/each}</div></div>
  <div class="thanh-day sticky bottom-0 -mx-4 -mb-4 grid grid-cols-2 gap-2 border-t border-vien bg-white p-3"><button type="button" class="nut-phu" disabled={!dangLoc(l, goc).length} onclick={() => (l = locTrong(goc))}>Xoá lọc</button><button type="button" class="nut-chinh" onclick={onDong}>Xem {dem({})} món</button></div>
</div></HopThoai>
