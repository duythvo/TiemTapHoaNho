<script lang="ts">
  import ChonNgay from './ChonNgay.svelte'
  import HopThoai from './HopThoai.svelte'
  import KeoGia from './KeoGia.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { dangLoc, locTrong, taoLoc, TEN, type LocThem, type Thieu } from '../lib/loc_them'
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
  <div class="space-y-2">{#each MUC as [k, ten] (k)}
    <div class="grid grid-cols-[6.5rem_1fr] items-center gap-2"><label class="text-base font-medium text-mo" for="loc-{k}">{ten}</label>
      <select id="loc-{k}" class="o truncate {l[k] !== (k === 'trangThai' ? goc : '') ? 'border-chinh font-semibold text-chinh-dam' : ''}" value={l[k]} onchange={(e) => (l = { ...l, [k]: e.currentTarget.value })}>{#each Object.entries(TEN[k]) as [id, t] (id)}<option value={id}>{id === 'chon' ? `${t}…` : `${t} (${dem({ [k]: id })})`}</option>{/each}</select></div>
    {#if k === 'han' && l.han === 'chon'}<ChonNgay bind:tu={l.hanTu} bind:den={l.hanDen} moiNgay />{/if}
  {/each}</div>
  <KeoGia bind:tu={l.giaTu} bind:den={l.giaDen} lonNhat={Math.max(0, ...ds.map((x) => x.gia_ban))} />
  <div role="group" aria-label="Còn thiếu"><p class="nhan">Còn thiếu thông tin</p><div class="flex flex-wrap gap-2">
    {#each Object.entries(TEN.thieu) as [id, t] (id)}{@render nut(t, l.thieu.includes(id as Thieu), dem({ thieu: [id as Thieu] }), () => (l.thieu = doi(l.thieu, id as Thieu)))}{/each}</div></div>
  <div class="thanh-day sticky bottom-0 -mx-4 -mb-4 grid grid-cols-2 gap-2 border-t border-vien bg-white p-3"><button type="button" class="nut-phu" disabled={!dangLoc(l, goc).length} onclick={() => (l = locTrong(goc))}>Xoá lọc</button><button type="button" class="nut-chinh" onclick={onDong}>Xem {dem({})} món</button></div>
</div></HopThoai>
