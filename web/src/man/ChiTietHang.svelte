<script lang="ts">
  import type { RecordModel } from 'pocketbase'
  import ClipboardCheck from '@lucide/svelte/icons/clipboard-check'
  import PackagePlus from '@lucide/svelte/icons/package-plus'
  import Pencil from '@lucide/svelte/icons/pencil'
  import CuonThem from '../chung/CuonThem.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { chuHan, conMay, hienGio, hienNgay, ngayVN } from '../lib/han'
  import { anh } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { hienSo, hienTien } from '../lib/tien'
  let { sp }: { sp: SanPham } = $props()
  let ls = $state.raw<RecordModel[]>([]), conNua = $state(true), dang = $state(false), loi = $state('')
  const TEN: Record<string, string> = { nhap: 'Nhập hàng', ban: 'Bán', huy: 'Huỷ đơn', kiem_kho: 'Kiểm kho', bo_hang: 'Bỏ hàng', tra_hang: 'Trả lại hàng' }
  async function tai() {
    if (dang) return
    dang = true; loi = ''
    const c = ls.at(-1)
    try {
      const r = await pb.collection('lich_su_kho').getList(1, 30, { skipTotal: true, sort: '-thoi_gian,-id', expand: 'nguoi_lam', ...mo,
        filter: pb.filter('san_pham = {:id}', { id: sp.id }) + (c ? pb.filter(' && (thoi_gian < {:t} || (thoi_gian = {:t} && id < {:i}))', { t: c.thoi_gian, i: c.id }) : '') })
      ls = [...ls, ...r.items]; conNua = r.items.length === 30
    } catch (e) { loi = laLoiMang(e) ? 'Cần có mạng để xem lịch sử' : chuLoi(e) } finally { dang = false }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Thông tin hàng" ve="hang"><button class="nut-tron text-chinh" disabled={!mang.coMang} onclick={() => di(`hang/sua/${sp.id}`)} aria-label="Sửa"><Pencil /></button></DauTrang>
  <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-3 p-3">
    {#if sp.hinh}<img src={anh(sp, false)} alt="" class="mx-auto max-h-60 rounded-2xl border border-vien bg-white object-contain" />{/if}
    <div><h2 class="text-2xl font-bold break-words">{sp.ten}</h2><p class="so text-[2.6rem] leading-tight font-extrabold text-chinh">{hienTien(sp.gia_ban)}</p>
      {#if !sp.dang_ban}<p class="font-semibold text-canh-bao">Đang ẩn, không bán</p>{/if}</div>
    <div class="grid grid-cols-2 gap-2"><button class="nut-chinh" disabled={!mang.coMang} onclick={() => di(`hang/nhap/${sp.id}`)}><PackagePlus class="shrink-0" />Nhập thêm</button><button class="nut-phu" disabled={!mang.coMang} onclick={() => di(`hang/kiem/${sp.id}`)}><ClipboardCheck class="shrink-0" />Kiểm kho</button></div>
    <dl class="the grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-3 [&>dd]:text-right [&>dd]:font-semibold [&>dd]:break-words [&>dt]:text-mo">
      <dt>Còn khoảng</dt><dd>{hienSo(sp.ton)} {sp.don_vi}</dd>
      <dt>Hạn dùng</dt><dd class={sp.han_dung && conMay(sp.han_dung) <= 30 ? 'text-canh-bao' : ''}>{sp.han_dung ? `${hienNgay(sp.han_dung)} · ${chuHan(conMay(sp.han_dung))}` : 'Chưa ghi'}</dd>
      {#if sp.gia_nhap}<dt>Giá nhập</dt><dd class="so">{hienTien(sp.gia_nhap)}</dd>{/if}
      {#if sp.nhom}<dt>Nhóm</dt><dd>{sp.nhom}</dd>{/if}{#if sp.vi_tri}<dt>Để ở</dt><dd>{sp.vi_tri}</dd>{/if}{#if sp.barcode}<dt>Mã vạch</dt><dd class="break-all">{sp.barcode}</dd>{/if}
    </dl>
    <h3 class="px-1 pt-2 text-lg font-bold">Lịch sử kho</h3>
    <div class="the divide-y divide-vien">
      {#each ls as x (x.id)}<div class="flex items-center gap-3 p-3"><div class="flex-1"><p class="font-semibold">{TEN[x.loai]}</p><p class="text-base text-mo">{hienGio(x.thoi_gian)} {hienNgay(ngayVN(x.thoi_gian))}{x.expand?.nguoi_lam ? ` · ${x.expand.nguoi_lam.name}` : ''}</p></div><span class="so shrink-0 text-lg font-bold {x.so_luong < 0 ? 'text-loi' : 'text-chinh'}">{x.so_luong > 0 ? '+' : ''}{hienSo(x.so_luong)}</span></div>
      {:else}{#if !conNua}<p class="p-4 text-center text-mo">Chưa có gì</p>{/if}{/each}
    </div>
    <CuonThem {conNua} {loi} dangTai={dang} taiThem={tai} />
  </div></div>
</div>
