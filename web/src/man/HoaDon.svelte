<script lang="ts">
  import { untrack } from 'svelte'
  import type { RecordModel } from 'pocketbase'
  import CuonThem from '../chung/CuonThem.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OTim from '../chung/OTim.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { congNgay, hienGio, hienNgay, homNay, ngayVN } from '../lib/han'
  import { suKien } from '../lib/su_kien.svelte'
  import { hienTien } from '../lib/tien'
  import { dieuKien } from '../lib/trang'
  let { hien }: { hien: boolean } = $props()
  let khoang = $state<'tat_ca' | 'nay' | 'qua' | 'tuan' | 'chon'>('tat_ca'), ngay = $state(homNay()), trangThai = $state(''), nguoi = $state(''), ma = $state('')
  let ds = $state.raw<RecordModel[]>([]), conNua = $state(true), dang = $state(false), loi = $state(''), lanDau = $state(true), nguoiBan = $state.raw<RecordModel[]>([])
  let luot = 0
  const KHOANG = [['tat_ca', 'Tất cả'], ['nay', 'Hôm nay'], ['qua', 'Hôm qua'], ['tuan', '7 ngày'], ['chon', 'Chọn ngày']] as const
  const loc = $derived.by(() => {
    const n = homNay()
    const [tu, den] = { tat_ca: ['', ''], nay: [n, n], qua: [congNgay(n, -1), congNgay(n, -1)], tuan: [congNgay(n, -6), n], chon: [ngay, ngay] }[khoang]
    return { tu, den, trangThai, nguoi, ma }
  })
  async function tai(lai = false) {
    if (dang && !lai) return
    const l = ++luot
    dang = true; loi = ''
    try {
      const r = await pb.collection('hoa_don').getList(1, 30, { skipTotal: true, sort: '-thoi_gian,-id', expand: 'nguoi_ban', filter: dieuKien(loc, lai ? undefined : (ds.at(-1) as unknown as { thoi_gian: string; id: string } | undefined), (a, b) => pb.filter(a, b)), ...mo })
      if (l !== luot) return // đã đổi bộ lọc trong lúc chờ
      ds = lai ? r.items : [...ds, ...r.items]
      conNua = r.items.length === 30
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem hoá đơn' : chuLoi(e) } finally { if (l === luot) { dang = false; lanDau = false } }
  }
  $effect(() => { void loc; const h = setTimeout(() => { lanDau = !ds.length; tai(true) }, ma ? 300 : 0); return () => clearTimeout(h) })
  // Vừa bán hoặc huỷ xong thì tải lại khi mở tab
  let daThay = suKien.hoaDon
  $effect(() => { if (hien && suKien.hoaDon !== daThay) { daThay = suKien.hoaDon; untrack(() => tai(true)) } })
  pb.collection('users').getFullList({ sort: 'name', ...mo }).then((x) => (nguoiBan = x), () => {})
  const nhom = $derived.by(() => {
    const m = new Map<string, RecordModel[]>()
    for (const h of ds) { const n = ngayVN(h.thoi_gian); m.has(n) ? m.get(n)!.push(h) : m.set(n, [h]) }
    return [...m]
  })
  const tenNgay = (n: string) => n === homNay() ? 'Hôm nay' : n === congNgay(homNay(), -1) ? 'Hôm qua' : hienNgay(n)
  const dangLoc = $derived(khoang !== 'tat_ca' || trangThai || nguoi || ma)
</script>
<div class="flex h-full flex-col">
  <header class="shrink-0 space-y-2 border-b border-vien bg-white p-2">
    <OTim bind:giaTri={ma} goi="Tìm mã hoá đơn" />
    <div class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {#each KHOANG as [id, ten] (id)}<button onclick={() => (khoang = id)} aria-pressed={khoang === id} class="min-h-11 shrink-0 rounded-full border px-4 text-base font-medium {khoang === id ? 'border-chinh bg-chinh text-white' : 'border-vien bg-white'}">{ten}</button>{/each}
    </div>
    {#if khoang === 'chon'}<input type="date" class="o" aria-label="Ngày" max={homNay()} value={ngay} onchange={(e) => { if (e.currentTarget.value) ngay = e.currentTarget.value }} />{/if}
    <div class="grid grid-cols-2 gap-2">
      <select class="o truncate text-base" bind:value={trangThai} aria-label="Trạng thái"><option value="">Mọi trạng thái</option><option value="hoan_tat">Hoàn tất</option><option value="da_huy">Đã huỷ</option></select>
      <select class="o truncate text-base" bind:value={nguoi} aria-label="Người bán"><option value="">Ai bán cũng được</option>{#each nguoiBan as n (n.id)}<option value={n.id}>{n.name}</option>{/each}</select>
    </div>
  </header>
  <KeoTaiLai class="flex-1 px-2 pb-4" onTaiLai={() => tai(true)}>
    {#if lanDau && !loi}<div class="pt-2"><Skeleton /></div>
    {:else}
      {#if dangLoc}<button class="min-h-11 px-2 text-base font-semibold text-chinh" onclick={() => { khoang = 'tat_ca'; trangThai = nguoi = ma = '' }}>Xoá lọc</button>{/if}
      {#each nhom as [n, hs] (n)}
        <h2 class="mt-3 mb-2 px-1 text-lg font-bold">{tenNgay(n)}</h2>
        <div class="space-y-2">{#each hs as h (h.id)}
          <button class="the flex w-full items-center gap-3 p-3 text-left {h.trang_thai === 'da_huy' ? 'opacity-70' : ''}" onclick={() => di(`hoa-don/${h.id}`)}>
            <span class="flex-1"><span class="block font-semibold">{h.ma}</span><span class="block text-base text-mo">{hienGio(h.thoi_gian)} · {h.expand?.nguoi_ban?.name ?? ''}</span></span>
            <span class="shrink-0 text-right"><span class="so block text-xl font-bold {h.trang_thai === 'da_huy' ? 'line-through' : 'text-chinh'}">{hienTien(h.tong_tien)}</span>{#if h.trang_thai === 'da_huy'}<span class="block text-base font-semibold text-loi">Đã huỷ</span>{/if}</span>
          </button>{/each}</div>
      {:else}{#if !loi && !dang}<p class="p-8 text-center text-mo">{dangLoc ? 'Không có hoá đơn nào khớp' : 'Chưa có hoá đơn nào'}</p>{/if}{/each}
      <CuonThem conNua={conNua && ds.length > 0} {loi} dangTai={dang} taiThem={() => tai(!ds.length)} />
    {/if}
  </KeoTaiLai>
</div>
