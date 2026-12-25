<script lang="ts">
  import type { RecordModel } from 'pocketbase'
  import CuonThem from '../chung/CuonThem.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../lib/api'
  import { hienGio, hienNgay, ngayVN } from '../lib/han'
  import type { SanPham } from '../lib/loc'
  import { hienSo } from '../lib/tien'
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
  <DauTrang tieuDe="Lịch sử kho" ve="hang" />
  <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-3 p-3">
    <div class="the flex items-center gap-3 p-3"><Hinh {sp} /><div class="flex-1"><p class="font-semibold break-words">{sp.ten}</p><p class="text-mo">Còn khoảng {hienSo(sp.ton)} {sp.don_vi}</p></div></div>
    <div class="the divide-y divide-vien">
      {#each ls as x (x.id)}<div class="flex items-center gap-3 p-3"><div class="flex-1"><p class="font-semibold">{TEN[x.loai]}</p><p class="text-base text-mo">{hienGio(x.thoi_gian)} {hienNgay(ngayVN(x.thoi_gian))}{x.expand?.nguoi_lam ? ` · ${x.expand.nguoi_lam.name}` : ''}</p></div><span class="so shrink-0 text-lg font-bold {x.so_luong < 0 ? 'text-loi' : 'text-chinh'}">{x.so_luong > 0 ? '+' : ''}{hienSo(x.so_luong)}</span></div>
      {:else}{#if !conNua}<p class="p-4 text-center text-mo">Chưa có gì</p>{/if}{/each}
    </div>
    <CuonThem {conNua} {loi} dangTai={dang} taiThem={tai} />
  </div></div>
</div>
