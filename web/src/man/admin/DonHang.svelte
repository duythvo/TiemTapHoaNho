<script lang="ts">
  import { untrack } from 'svelte'
  import type { RecordModel } from 'pocketbase'
  import Bang from '../../chung/Bang.svelte'
  import ChonNgay from '../../chung/ChonNgay.svelte'
  import OTim from '../../chung/OTim.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import DonNhap from '../DonNhap.svelte'
  import { lucNao, type TaiKhoan } from '../../lib/admin'
  import { chuLoi, laLoiMang, mo, pb } from '../../lib/api'
  import { di } from '../../lib/duong.svelte'
  import { congNgay, homNay } from '../../lib/han'
  import { demNhap, nhap } from '../../lib/nhap.svelte'
  import { hienTien } from '../../lib/tien'
  import { coDong, dieuKien } from '../../lib/trang'
  let { hien, tk }: { hien: boolean; tk: TaiKhoan[] } = $props()
  const TAB = [['', 'Tất cả'], ['hoan_tat', 'Hoàn tất'], ['da_huy', 'Đã huỷ'], ['nhap', 'Đơn nháp']] as const
  const KHOANG = [['tat_ca', 'Mọi lúc'], ['nay', 'Hôm nay'], ['qua', 'Hôm qua'], ['tuan', '7 ngày'], ['thang', 'Tháng này'], ['chon', 'Chọn ngày…']] as const
  let tab = $state<(typeof TAB)[number][0]>(''), khoang = $state<(typeof KHOANG)[number][0]>('tat_ca'), tuNgay = $state(homNay()), denNgay = $state(homNay()), nguoi = $state(''), thanhToan = $state(''), ma = $state('')
  let trang = $state(1), moi = $state(coDong()), kq = $state.raw<{ ds: RecordModel[]; tong: number } | null>(null), loi = $state(''), dang = $state(false), luot = 0, maCu = ''
  const loc = $derived.by(() => {
    const n = homNay()
    const [tu, den] = { tat_ca: ['', ''], nay: [n, n], qua: [congNgay(n, -1), congNgay(n, -1)], tuan: [congNgay(n, -6), n], thang: [n.slice(0, 8) + '01', n], chon: [tuNgay, denNgay] }[khoang]
    return { tu, den, trangThai: tab, nguoi, ma, thanhToan }
  })
  async function tai() {
    const l = ++luot; loi = ''; dang = true
    try {
      const r = await pb.collection('hoa_don').getList(trang, moi, { sort: '-thoi_gian,-id', expand: 'nguoi_ban', filter: dieuKien(loc, undefined, (a, b) => pb.filter(a, b)), ...mo })
      if (l === luot) kq = { ds: r.items, tong: r.totalItems }
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem đơn hàng' : chuLoi(e) } finally { if (l === luot) dang = false }
  }
  // Đổi bộ lọc thì về trang đầu; gõ chữ thì chờ gõ xong
  $effect.pre(() => { void loc; untrack(() => (trang = 1)) })
  $effect(() => { void [loc, trang, moi]; if (!hien || tab === 'nhap') return; const h = setTimeout(tai, ma === maCu ? 0 : 300); maCu = ma; return () => clearTimeout(h) })
  $effect(() => { if (hien) untrack(demNhap) })
  const xoaLoc = () => { khoang = 'tat_ca'; nguoi = thanhToan = ma = '' }
  const COT = [{ ten: 'Mã đơn' }, { ten: 'Lúc' }, { ten: 'Khách' }, { ten: 'Người bán' }, { ten: 'Thanh toán' }, { ten: 'Trạng thái' }, { ten: 'Tổng tiền', phai: true }]
</script>
<div class="space-y-4">
  <div class="flex flex-wrap gap-2">{#each TAB as [id, t] (id)}<button class="chip" aria-pressed={tab === id} onclick={() => (tab = id)}>{t}{id === 'nhap' && nhap.so ? ` (${nhap.so})` : ''}</button>{/each}</div>
  <div class="grid items-center gap-3 {tab === 'nhap' ? 'max-w-xl' : 'sm:grid-cols-3 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr]'}">
    <div class={tab === 'nhap' ? '' : 'sm:col-span-3 xl:col-span-1'}><OTim bind:giaTri={ma} goi={tab === 'nhap' ? 'Tìm tên gọi, tên hàng' : 'Tìm mã đơn, khách, tên hàng'} /></div>
    {#if tab !== 'nhap'}
      <select class="o" aria-label="Thời gian" bind:value={khoang}>{#each KHOANG as [id, t] (id)}<option value={id}>{t}</option>{/each}</select>
      <select class="o" aria-label="Thanh toán" bind:value={thanhToan}><option value="">Mọi cách trả</option><option value="tien_mat">Tiền mặt</option><option value="chuyen_khoan">Chuyển khoản</option></select>
      <select class="o" aria-label="Người bán" bind:value={nguoi}><option value="">Mọi người bán</option>{#each tk as x (x.id)}<option value={x.id}>{x.name}</option>{/each}</select>{/if}</div>
  {#if tab === 'nhap'}<DonNhap bang {hien} chu={ma} />
  {:else}
    {#if khoang === 'chon'}<div class="max-w-md"><ChonNgay bind:tu={tuNgay} bind:den={denNgay} /></div>{/if}
    {#if khoang !== 'tat_ca' || nguoi || thanhToan || ma}<button class="min-h-10 font-semibold text-chinh" onclick={xoaLoc}>Xoá lọc</button>{/if}
    {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
    {:else if !kq}<Skeleton dong={6} />
    {:else}<Bang ten="Đơn hàng" cot={COT} ds={kq.ds} tong={kq.tong} bind:trang bind:moi {dang} dv="đơn" rong="min-w-[56rem]" trong="Không có đơn nào khớp">
      {#snippet dong(h)}<tr><td class="p-0!"><button class="so min-h-12 w-full p-3 text-left font-semibold whitespace-nowrap text-chinh" onclick={() => di(`hoa-don/${h.id}`)}>{h.ma}</button></td><td class="so whitespace-nowrap">{lucNao(h.thoi_gian)}</td><td class="break-words">{h.ten_khach || 'Khách lẻ'}</td><td>{h.expand?.nguoi_ban?.name ?? ''}</td><td><span class="nhan-mau {h.thanh_toan === 'chuyen_khoan' ? 'm-lai' : 'm-hang'}">{h.thanh_toan === 'chuyen_khoan' ? 'Chuyển khoản' : 'Tiền mặt'}</span></td>
        <td><span class="rounded px-2 py-0.5 text-sm font-medium whitespace-nowrap {h.trang_thai === 'da_huy' ? 'bg-loi-nen text-loi' : 'bg-chinh-nhat text-chinh-dam'}">{h.trang_thai === 'da_huy' ? 'Đã huỷ' : 'Hoàn tất'}</span></td><td class="so text-right font-semibold whitespace-nowrap {h.trang_thai === 'da_huy' ? 'text-mo line-through' : ''}">{hienTien(h.tong_tien)}</td></tr>{/snippet}</Bang>{/if}
  {/if}
</div>
