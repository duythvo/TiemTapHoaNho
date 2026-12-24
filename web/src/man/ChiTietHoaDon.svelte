<script lang="ts">
  import type { RecordModel } from 'pocketbase'
  import DauTrang from '../chung/DauTrang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, goi, laLoiMang, mo, pb } from '../lib/api'
  import { hienGio, hienNgay, ngayVN } from '../lib/han'
  import { hang } from '../lib/hang.svelte'
  import { mang } from '../lib/mang.svelte'
  import { suKien } from '../lib/su_kien.svelte'
  import { hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { id }: { id: string } = $props()
  let hd = $state.raw<RecordModel | null>(null), ct = $state.raw<RecordModel[]>([]), loi = $state(''), hoi = $state(false), gui = $state(false)
  async function tai() {
    loi = ''
    try {
      const [a, b] = await Promise.all([pb.collection('hoa_don').getOne(id, { expand: 'nguoi_ban', ...mo }), pb.collection('hoa_don_chi_tiet').getFullList({ filter: pb.filter('hoa_don = {:id}', { id }), sort: 'created', ...mo })])
      hd = a; ct = b
    } catch (e) { loi = laLoiMang(e) ? 'Cần có mạng để xem hoá đơn' : chuLoi(e) }
  }
  tai()
  async function huy() {
    gui = true
    try { await goi(`huy/${id}`); toast.thanhCong(`Đã huỷ ${hd!.ma}`); suKien.hoaDon++; hang.tai().catch(() => {}) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false; hoi = false; tai() }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe={hd?.ma ?? 'Hoá đơn'} ve="hoa-don" />
  <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-3 p-3">
    {#if loi}<div class="p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
    {:else if !hd}<Skeleton dong={3} />
    {:else}
      {#if hd.trang_thai === 'da_huy'}<p class="rounded-xl bg-loi-nen p-3 text-center font-bold text-loi">Hoá đơn đã huỷ</p>{/if}
      <p class="text-mo">{hienGio(hd.thoi_gian)} ngày {hienNgay(ngayVN(hd.thoi_gian))} · {hd.expand?.nguoi_ban?.name ?? ''}</p>
      <div class="the divide-y divide-vien">{#each ct as d (d.id)}<div class="p-3"><p class="font-semibold break-words">{d.ten}</p><div class="flex flex-wrap justify-between gap-x-3"><span class="so text-mo">{hienSo(d.so_luong)} {d.don_vi} × {hienTien(d.gia)}</span><span class="so font-bold">{hienTien(d.thanh_tien)}</span></div></div>{/each}</div>
      <div class="flex flex-wrap items-baseline justify-between px-1"><span class="text-lg">Tổng cộng</span><span class="so text-3xl font-extrabold {hd.trang_thai === 'da_huy' ? 'line-through' : 'text-chinh'}">{hienTien(hd.tong_tien)}</span></div>
      {#if hd.trang_thai !== 'da_huy'}<button class="nut-loi w-full" disabled={!mang.coMang} onclick={() => (hoi = true)}>Huỷ hoá đơn</button>{/if}
    {/if}
  </div></div>
</div>
{#if hoi && hd}<HopThoai tieuDe="Huỷ hoá đơn {hd.ma}?" onDong={() => (hoi = false)}><p class="mb-3">{hienTien(hd.tong_tien)} sẽ không tính vào doanh thu, hàng được cộng lại vào kho. Huỷ rồi không lấy lại được.</p><button class="nut-loi w-full" disabled={gui} onclick={huy}>{gui ? 'Đang huỷ…' : 'Huỷ hoá đơn'}</button></HopThoai>{/if}
