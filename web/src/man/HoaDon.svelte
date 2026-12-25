<script lang="ts">
  import { untrack } from 'svelte'
  import type { RecordModel } from 'pocketbase'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import Plus from '@lucide/svelte/icons/plus'
  import DonNhap from './DonNhap.svelte'
  import ChonNgay from '../chung/ChonNgay.svelte'
  import CuonThem from '../chung/CuonThem.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OTim from '../chung/OTim.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../lib/api'
  import { di, thay } from '../lib/duong.svelte'
  import { congNgay, hienGio, hienNgay, homNay, ngayVN } from '../lib/han'
  import { demNhap, nhap } from '../lib/nhap.svelte'
  import { suKien } from '../lib/su_kien.svelte'
  import { hienTien } from '../lib/tien'
  import { dieuKien } from '../lib/trang'
  let { hien }: { hien: boolean } = $props()
  let khoang = $state<'tat_ca' | 'nay' | 'qua' | 'tuan' | 'thang' | 'chon'>('tat_ca'), tuNgay = $state(homNay()), denNgay = $state(homNay()), trangThai = $state(''), nguoi = $state(''), ma = $state(''), thanhToan = $state(''), moLoc = $state(false)
  let xemNhap = $state(false)
  let ds = $state.raw<RecordModel[]>([]), conNua = $state(true), dang = $state(false), loi = $state(''), lanDau = $state(true), nguoiBan = $state.raw<RecordModel[]>([])
  let luot = 0
  const KHOANG = [['tat_ca', 'Tất cả'], ['nay', 'Hôm nay'], ['qua', 'Hôm qua'], ['tuan', '7 ngày'], ['thang', 'Tháng này'], ['chon', 'Chọn ngày']] as const
  const loc = $derived.by(() => {
    const n = homNay()
    const [tu, den] = { tat_ca: ['', ''], nay: [n, n], qua: [congNgay(n, -1), congNgay(n, -1)], tuan: [congNgay(n, -6), n], thang: [n.slice(0, 8) + '01', n], chon: [tuNgay, denNgay] }[khoang]
    return { tu, den, trangThai, nguoi, ma, thanhToan }
  })
  /** giu: tải lại đúng số đơn đang hiện, để không mất chỗ đang lướt. */
  async function tai(lai = false, giu = false) {
    if (dang && !lai) return
    const l = ++luot, so = giu ? Math.min(500, Math.max(30, ds.length)) : 30
    dang = true; loi = ''
    try {
      const r = await pb.collection('hoa_don').getList(1, so, { skipTotal: true, sort: '-thoi_gian,-id', expand: 'nguoi_ban', filter: dieuKien(loc, lai ? undefined : (ds.at(-1) as unknown as { thoi_gian: string; id: string } | undefined), (a, b) => pb.filter(a, b)), ...mo })
      if (l !== luot) return // đã đổi bộ lọc trong lúc chờ
      ds = lai ? r.items : [...ds, ...r.items]
      conNua = r.items.length === so
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem hoá đơn' : chuLoi(e) } finally { if (l === luot) { dang = false; lanDau = false } }
  }
  $effect(() => { if (hien) untrack(demNhap) })
  $effect(() => { void loc; if (xemNhap) return; const h = setTimeout(() => { lanDau = !ds.length; tai(true) }, ma ? 300 : 0); return () => clearTimeout(h) })
  // Vừa bán hoặc huỷ xong thì tải lại khi mở tab
  let daThay = suKien.hoaDon
  $effect(() => { if (hien && suKien.hoaDon !== daThay) { daThay = suKien.hoaDon; untrack(() => tai(true, true)) } })
  pb.collection('users').getFullList({ sort: 'name', ...mo }).then((x) => (nguoiBan = x), () => {})
  const nhom = $derived.by(() => {
    const m = new Map<string, RecordModel[]>()
    for (const h of ds) { const n = ngayVN(h.thoi_gian); m.has(n) ? m.get(n)!.push(h) : m.set(n, [h]) }
    return [...m]
  })
  const tenNgay = (n: string) => n === homNay() ? 'Hôm nay' : n === congNgay(homNay(), -1) ? 'Hôm qua' : hienNgay(n)
  const soLoc = $derived(+(khoang !== 'tat_ca') + +!!nguoi + +!!thanhToan)
  const dangLoc = $derived(soLoc || trangThai || ma)
  const xoaLoc = () => { khoang = 'tat_ca'; trangThai = nguoi = ma = thanhToan = '' }
  const TAB = [['', 'Tất cả'], ['hoan_tat', 'Hoàn tất'], ['da_huy', 'Đã huỷ']] as const
</script>
<div class="relative flex h-full flex-col">
  <header class="shrink-0 border-b border-vien bg-white">
    <h1 class="px-3 pt-2 text-xl font-bold">Đơn hàng</h1>
    <div class="flex overflow-x-auto [scrollbar-width:none]">{#each TAB as [id, ten] (id)}<button class="mt" aria-pressed={!xemNhap && trangThai === id} onclick={() => { xemNhap = false; trangThai = id }}>{ten}</button>{#if !id}<button class="mt" aria-pressed={xemNhap} onclick={() => (xemNhap = true)}>Đơn nháp{#if nhap.so}<span class="ml-1 min-w-4 rounded-full bg-loi px-1 text-center text-[10px] leading-4 font-bold text-white">{nhap.so}</span>{/if}</button>{/if}{/each}</div>
    <div class="flex items-center gap-1 p-2"><OTim bind:giaTri={ma} goi={xemNhap ? 'Tìm tên gọi, tên hàng' : 'Tìm mã đơn, khách, tên hàng'} />{#if !xemNhap}<button class="nut-tron relative {soLoc ? 'text-chinh' : ''}" onclick={() => (moLoc = true)} aria-label="Bộ lọc"><ListFilter size={22} />{#if soLoc}<span class="absolute top-1 right-0.5 min-w-4 rounded-full bg-chinh px-1 text-center text-[10px] leading-4 font-bold text-white">{soLoc}</span>{/if}</button>{/if}</div>
  </header>
  {#if xemNhap}<div class="min-h-0 flex-1"><DonNhap nhung {hien} chu={ma} /></div>{:else}
  <KeoTaiLai class="flex-1 px-2 pb-20" onTaiLai={() => tai(true)}>
    {#if lanDau && !loi}<div class="pt-2"><Skeleton /></div>
    {:else}
      {#if dangLoc}<div class="flex items-center justify-between gap-2 px-1"><span class="so text-mo">{loc.tu ? (loc.tu === loc.den ? hienNgay(loc.tu) : `${hienNgay(loc.tu)} – ${hienNgay(loc.den)}`) : ''}</span><button class="min-h-10 px-2 font-semibold text-chinh" onclick={xoaLoc}>Xoá lọc</button></div>{/if}
      {#each nhom as [n, hs] (n)}
        <h2 class="mt-3 mb-2 px-1 font-bold text-mo">{tenNgay(n)}</h2>
        <div class="space-y-2">{#each hs as h (h.id)}
          <button class="the block w-full p-3 text-left [contain-intrinsic-size:auto_6.5rem] [content-visibility:auto]" onclick={() => di(`hoa-don/${h.id}`)}>
            <span class="flex items-start gap-2"><span class="flex-1 truncate font-semibold">{h.ten_khach || 'Khách lẻ'}</span><span class="shrink-0 rounded px-2 py-0.5 text-sm font-medium {h.trang_thai === 'da_huy' ? 'bg-loi-nen text-loi' : 'bg-chinh-nhat text-chinh-dam'}">{h.trang_thai === 'da_huy' ? 'Đã huỷ' : 'Hoàn tất'}</span></span>
            <span class="flex justify-between gap-2 border-b border-vien pb-2 text-sm text-mo"><span class="truncate">{hienGio(h.thoi_gian)} · {h.expand?.nguoi_ban?.name ?? ''}</span><span class="so shrink-0">{h.ma}</span></span>
            <span class="flex flex-wrap items-baseline justify-between gap-x-2 pt-2"><span class="text-mo">{h.thanh_toan === 'chuyen_khoan' ? 'Chuyển khoản' : 'Tiền mặt'}</span><span class="so text-lg font-bold {h.trang_thai === 'da_huy' ? 'text-mo line-through' : ''}">{hienTien(h.tong_tien)}</span></span>
          </button>{/each}</div>
      {:else}{#if !loi && !dang}<p class="p-8 text-center text-mo">{dangLoc ? 'Không có đơn nào khớp' : 'Chưa có đơn nào'}</p>{/if}{/each}
      <CuonThem conNua={conNua && ds.length > 0} {loi} dangTai={dang} taiThem={() => tai(!ds.length)} />
    {/if}
  </KeoTaiLai>{/if}
  <button class="absolute right-4 bottom-6 flex size-14 items-center justify-center rounded-full bg-chinh text-white shadow-lg active:scale-95" onclick={() => thay('ban')} aria-label="Bán đơn mới"><Plus size={28} /></button>
</div>
{#if moLoc}
  <HopThoai tieuDe="Lọc đơn hàng" onDong={() => (moLoc = false)}><div class="space-y-4">
    <div><p class="nhan">Thời gian</p><div class="flex flex-wrap gap-2">{#each KHOANG as [id, ten] (id)}<button class="chip" aria-pressed={khoang === id} onclick={() => (khoang = id)}>{ten}</button>{/each}</div>
      {#if khoang === 'chon'}<div class="mt-3"><ChonNgay bind:tu={tuNgay} bind:den={denNgay} /></div>{/if}</div>
    <div><p class="nhan">Thanh toán</p><div class="flex flex-wrap gap-2">{#each [['', 'Tất cả'], ['tien_mat', 'Tiền mặt'], ['chuyen_khoan', 'Chuyển khoản']] as [id, ten] (id)}<button class="chip" aria-pressed={thanhToan === id} onclick={() => (thanhToan = id)}>{ten}</button>{/each}</div></div>
    <div><p class="nhan">Người bán</p><div class="flex flex-wrap gap-2"><button class="chip" aria-pressed={!nguoi} onclick={() => (nguoi = '')}>Tất cả</button>{#each nguoiBan as n (n.id)}<button class="chip" aria-pressed={nguoi === n.id} onclick={() => (nguoi = n.id)}>{n.name}</button>{/each}</div></div>
    <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={xoaLoc}>Xoá lọc</button><button class="nut-chinh" onclick={() => (moLoc = false)}>Xem</button></div></div></HopThoai>
{/if}
