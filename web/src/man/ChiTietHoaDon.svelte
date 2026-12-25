<script lang="ts">
  import type { RecordModel } from 'pocketbase'
  import Check from '@lucide/svelte/icons/check'
  import X from '@lucide/svelte/icons/x'
  import Banknote from '@lucide/svelte/icons/banknote'
  import Copy from '@lucide/svelte/icons/copy'
  import Landmark from '@lucide/svelte/icons/landmark'
  import Printer from '@lucide/svelte/icons/printer'
  import PhieuIn from './PhieuIn.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, goi, laLoiMang, mo, pb } from '../lib/api'
  import { hienGio, hienNgay, ngayVN } from '../lib/han'
  import { thay } from '../lib/duong.svelte'
  import { gio } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import { mang } from '../lib/mang.svelte'
  import { suKien } from '../lib/su_kien.svelte'
  import { hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { id }: { id: string } = $props()
  let hd = $state.raw<RecordModel | null>(null), ct = $state.raw<RecordModel[]>([]), lanHuy = $state.raw<RecordModel | null>(null), loi = $state(''), hoi = $state(false), gui = $state(false)
  async function tai() {
    loi = ''
    try {
      const [a, b] = await Promise.all([pb.collection('hoa_don').getOne(id, { expand: 'nguoi_ban', ...mo }), pb.collection('hoa_don_chi_tiet').getFullList({ filter: pb.filter('hoa_don = {:id}', { id }), sort: 'created', ...mo })])
      const h = a.trang_thai === 'da_huy' ? (await pb.collection('lich_su_kho').getList(1, 1, { filter: pb.filter("hoa_don = {:id} && loai = 'huy'", { id }), expand: 'nguoi_lam', skipTotal: true, ...mo })).items[0] : null
      hd = a; ct = b; lanHuy = h ?? null
    } catch (e) { loi = laLoiMang(e) ? 'Cần có mạng để xem hoá đơn' : chuLoi(e) }
  }
  tai()
  /** Bán lại đơn này: chép món sang giỏ, lấy giá bây giờ. */
  function chep() {
    if (gio.t.dong.length || gio.khoaSua) return toast.loi('Đang có đơn bán dở. Bán hoặc lưu nháp đơn đó trước')
    let bo = 0
    for (const d of [...ct].reverse()) { const sp = hang.theoId.get(d.san_pham); if (sp?.dang_ban) gio.them(sp, d.so_luong); else bo++ }
    if (bo === ct.length) return toast.loi('Các món này không còn bán')
    if (bo) toast.tin(`Bỏ ra ${bo} món không còn bán`)
    thay('ban/xac-nhan')
  }
  const luc = (t: string) => `${hienGio(t)} ${hienNgay(ngayVN(t))}`
  async function huy() {
    gui = true
    try { await goi(`huy/${id}`); toast.thanhCong(`Đã huỷ ${hd!.ma}`); suKien.hoaDon++; hang.tai().catch(() => {}) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false; hoi = false; tai() }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Chi tiết đơn" ve="hoa-don">{#if hd}<button class="nut-tron" onclick={chep} aria-label="Bán lại đơn này"><Copy size={22} /></button><button class="nut-tron" onclick={() => window.print()} aria-label="In hoá đơn"><Printer size={22} /></button>{/if}</DauTrang>
  <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-2 pb-4">
    {#if loi}<div class="p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
    {:else if !hd}<div class="p-3"><Skeleton dong={3} /></div>
    {:else}
      {const huyRoi = $derived(hd.trang_thai === 'da_huy')}
      {#if huyRoi}<p class="bg-loi-nen p-3 text-center font-bold text-loi">Hoá đơn đã huỷ</p>{/if}
      <div class="bg-white p-3"><div class="flex items-start justify-between gap-3"><p class="text-lg font-semibold break-words">{hd.ten_khach || 'Khách lẻ'}</p><p class="so shrink-0 text-mo">{hd.ma}</p></div>{#if hd.ghi_chu}<p class="break-words text-mo">Ghi chú: {hd.ghi_chu}</p>{/if}</div>
      <section class="bg-white px-3 pt-3"><h2 class="text-mo">Sản phẩm ({ct.length})</h2><div class="divide-y divide-vien">{#each ct as d (d.id)}{const sp = $derived(hang.theoId.get(d.san_pham))}
        <div class="flex items-start gap-3 py-3">{#if sp}<Hinh {sp} co="size-13" />{/if}<p class="flex-1 break-words">{d.ten}</p><p class="so max-w-[55%] shrink-0 text-right"><span class="block text-mo">{hienTien(d.gia)} x {hienSo(d.so_luong)} {d.don_vi}</span><b>{hienTien(d.thanh_tien)}</b></p></div>{/each}</div></section>
      <section class="space-y-2 bg-white p-3"><div class="flex justify-between gap-3"><span>Tiền hàng</span><span class="so">{hienTien(hd.tien_hang)}</span></div><div class="flex justify-between gap-3"><span>Giảm giá</span><span class="so">{hd.giam_gia ? '-' : ''}{hienTien(hd.giam_gia)}</span></div>
        <div class="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-vien pt-2"><span class="text-lg font-semibold">Tổng cộng</span><span class="so text-2xl font-extrabold {huyRoi ? 'text-mo line-through' : 'text-chinh'}">{hienTien(hd.tong_tien)}</span></div></section>
      <section class="bg-white p-3"><h2 class="mb-2 text-lg font-semibold">Thanh toán</h2>
        <div class="flex items-center gap-3 rounded-xl bg-stone-100 p-3">{#if hd.thanh_toan === 'chuyen_khoan'}<Landmark size={20} class="shrink-0 text-chinh" />Chuyển khoản{:else}<Banknote size={20} class="shrink-0 text-chinh" />Tiền mặt{/if}<b class="so ml-auto">{hienTien(hd.tong_tien)}</b></div>
        {#if hd.khach_dua}<p class="so mt-2 text-mo">Khách đưa {hienTien(hd.khach_dua)}, thối {hienTien(hd.khach_dua - hd.tong_tien)}</p>{/if}</section>
      <section class="bg-white p-3"><h2 class="mb-2 text-lg font-semibold">Lịch sử thao tác</h2>
        <ol class="flex">
          {#each [{ ten: 'Bán hàng', loi: false, luc: hd.thoi_gian, ai: hd.expand?.nguoi_ban?.name }, ...(huyRoi ? [{ ten: 'Huỷ đơn', loi: true, luc: lanHuy?.thoi_gian ?? hd.updated, ai: lanHuy?.expand?.nguoi_lam?.name }] : [{ ten: 'Hoàn tất', loi: false, luc: hd.thoi_gian, ai: '' }])] as x, i (x.ten)}
            <li class="relative flex flex-1 flex-col items-center text-center">{#if i}<span class="absolute top-3 right-1/2 h-0.5 w-full bg-vien"></span>{/if}
              <span class="relative flex size-6 items-center justify-center rounded-full text-white {x.loi ? 'bg-loi' : 'bg-chinh'}">{#if x.loi}<X size={14} />{:else}<Check size={14} />{/if}</span>
              <span class="mt-1 font-medium">{x.ten}</span><span class="so text-sm text-mo">{luc(x.luc)}</span>{#if x.ai}<span class="text-sm text-mo">{x.ai}</span>{/if}</li>{/each}</ol></section>
      {#if !huyRoi}<div class="px-3 pt-1"><button class="nut-loi w-full" disabled={!mang.coMang} onclick={() => (hoi = true)}>Huỷ hoá đơn</button></div>{/if}
    {/if}
  </div></div>
</div>
{#if hd}<PhieuIn {hd} {ct} />{/if}
{#if hoi && hd}<HopThoai tieuDe="Huỷ hoá đơn {hd.ma}?" onDong={() => (hoi = false)}><p class="mb-3">{hienTien(hd.tong_tien)} sẽ không tính vào doanh thu, hàng được cộng lại vào kho. Huỷ rồi không lấy lại được.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoi = false)}>Không huỷ</button><button class="nut-loi" disabled={gui} onclick={huy}>{gui ? 'Đang huỷ…' : 'Huỷ hoá đơn'}</button></div></HopThoai>{/if}
