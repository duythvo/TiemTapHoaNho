<script lang="ts">
  import OTim from '../../chung/OTim.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { di } from '../../lib/duong.svelte'
  import { hienNgay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { LOC_TRONG, locHang, type BoLocHang } from '../../lib/loc'
  import { hienSo, hienTien } from '../../lib/tien'
  const MOI = 50
  let loc = $state<BoLocHang>({ ...LOC_TRONG }), trang = $state(1)
  const kq = $derived(locHang(hang.ds, { ...loc, nhom: hang.nhom.includes(loc.nhom) ? loc.nhom : '' })), so = $derived(Math.max(1, Math.ceil(kq.length / MOI))), xem = $derived(kq.slice((trang - 1) * MOI, trang * MOI))
  $effect(() => { void [loc.chu, loc.nhanh, loc.nhom, loc.sap]; trang = 1 })
</script>
<div class="space-y-3">
  <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"><OTim bind:giaTri={loc.chu} goi="Tìm tên hoặc mã vạch" />
    <select class="o" bind:value={loc.nhanh} aria-label="Lọc"><option value="tat_ca">Đang bán</option><option value="sap_het">Sắp hết</option><option value="gan_han">Gần hết hạn</option><option value="dang_an">Ngừng bán</option></select>
    <select class="o" bind:value={loc.nhom} aria-label="Nhóm"><option value="">Mọi nhóm</option>{#each hang.nhom as n (n)}<option value={n}>{n}</option>{/each}</select>
    <select class="o" bind:value={loc.sap} aria-label="Sắp xếp"><option value="ten">Theo tên</option><option value="gia">Giá thấp trước</option><option value="ton">Tồn ít trước</option><option value="moi">Mới sửa trước</option></select></div>
  <div class="flex flex-wrap items-center justify-between gap-2"><p class="text-mo">{kq.length} món</p><button class="nut-chinh" onclick={() => di('hang/moi')}>Thêm hàng</button></div>
  {#if !hang.sanSang}<Skeleton />{:else}
    <div class="the overflow-x-auto"><table class="w-full min-w-[46rem] text-left text-base"><thead class="border-b border-vien bg-stone-50 text-mo"><tr>{#each ['Tên hàng', 'Mã vạch', 'Giá bán', 'Giá nhập', 'Tồn', 'Hạn dùng', 'Nhóm'] as t (t)}<th class="p-3 font-semibold whitespace-nowrap">{t}</th>{/each}</tr></thead>
      <tbody class="divide-y divide-vien">{#each xem as x (x.id)}<tr class="hover:bg-chinh-nhat/50"><td class="p-0"><button class="min-h-12 w-full p-3 text-left font-semibold break-words text-chinh" onclick={() => di(`hang/sua/${x.id}`)}>{x.ten}</button></td><td class="so p-3">{x.barcode}</td><td class="so p-3 font-semibold">{hienTien(x.gia_ban)}</td><td class="so p-3">{x.gia_nhap ? hienTien(x.gia_nhap) : ''}</td><td class="so p-3 whitespace-nowrap">{hienSo(x.ton)} {x.don_vi}</td><td class="so p-3">{hienNgay(x.han_dung)}</td><td class="p-3">{x.nhom}</td></tr>{:else}<tr><td colspan="7" class="p-8 text-center text-mo">Không có hàng nào khớp</td></tr>{/each}</tbody></table></div>
    {#if so > 1}<div class="flex flex-wrap items-center justify-center gap-2"><button class="nut-phu" disabled={trang === 1} onclick={() => trang--}>Trước</button><span class="px-2">Trang {trang} / {so}</span><button class="nut-phu" disabled={trang === so} onclick={() => trang++}>Sau</button></div>{/if}
  {/if}
</div>
