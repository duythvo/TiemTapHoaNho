<script lang="ts">
  import { untrack } from 'svelte'
  import type { RecordModel } from 'pocketbase'
  import ArrowDownLeft from '@lucide/svelte/icons/arrow-down-left'
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right'
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import Scale from '@lucide/svelte/icons/scale'
  import ShoppingCart from '@lucide/svelte/icons/shopping-cart'
  import Bang from '../../chung/Bang.svelte'
  import ChonNgay from '../../chung/ChonNgay.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import PhieuThuChi from './PhieuThuChi.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../../lib/api'
  import { congNgay, hienNgay, homNay } from '../../lib/han'
  import { mang } from '../../lib/mang.svelte'
  import { layThongKe, type TK } from '../../lib/thong_ke'
  import { hienTien } from '../../lib/tien'
  let { bang = false }: { bang?: boolean } = $props()
  let trang = $state(1)
  let thang = $state(homNay().slice(0, 7)), loc = $state<'' | 'thu' | 'chi'>(''), tk = $state.raw<TK | null>(null), ds = $state.raw<RecordModel[]>([]), loi = $state(''), luot = 0
  let mo_ = $state<{ loai: 'thu' | 'chi'; cu?: RecordModel } | null>(null)
  let theoNgay = $state(false), tuNgay = $state(homNay().slice(0, 8) + '01'), denNgay = $state(homNay())
  const dauThang = $derived(thang + '-01')
  const tu = $derived(theoNgay ? tuNgay : dauThang), den = $derived(theoNgay ? denNgay : congNgay(congNgay(dauThang, 31).slice(0, 8) + '01', -1))
  const doi = (n: number) => (thang = congNgay(dauThang, n < 0 ? -1 : 31).slice(0, 7))
  async function tai() {
    const l = ++luot; loi = ''
    try {
      const [a, b] = await Promise.all([layThongKe(tu, den), pb.collection('thu_chi').getFullList({ filter: pb.filter('ngay >= {:tu} && ngay <= {:den}', { tu, den }), sort: '-ngay,-created', expand: 'nguoi_tao', ...mo })])
      if (l === luot) { tk = a; ds = b }
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem thu chi' : chuLoi(e) }
  }
  $effect(() => { void [tu, den, loc]; untrack(() => (trang = 1)) })
  $effect(() => { void [tu, den]; untrack(() => { tk = null; tai() }) })
  // Tiền bán mỗi ngày là một dòng thu, tự lấy từ đơn hàng
  const nhom = $derived.by(() => {
    const m = new Map<string, { ban: number; don: number; ds: RecordModel[] }>()
    const lay = (n: string) => { if (!m.has(n)) m.set(n, { ban: 0, don: 0, ds: [] }); return m.get(n)! }
    if (loc !== 'chi') for (const x of tk?.theo_ngay ?? []) Object.assign(lay(x.ngay), { ban: x.tien, don: x.so_don })
    for (const x of ds) if (!loc || x.loai === loc) lay(x.ngay).ds.push(x)
    return [...m].sort((a, b) => (a[0] < b[0] ? 1 : -1))
  })
  const dong_ = $derived(nhom.flatMap(([ngay, g]) => [...(g.don ? [{ ngay, ban: g.ban, don: g.don, x: null }] : []), ...g.ds.map((x) => ({ ngay, ban: 0, don: 0, x }))]))
  const thu = $derived(tk ? tk.doanh_thu + tk.thu_khac : 0), con = $derived(thu - (tk?.chi ?? 0))
</script>
<div class="space-y-3 {bang ? '' : 'mx-auto max-w-xl'}">
  <div class="flex gap-2 {bang ? '' : 'justify-center'}"><button class="chip" aria-pressed={!theoNgay} onclick={() => (theoNgay = false)}>Theo tháng</button><button class="chip" aria-pressed={theoNgay} onclick={() => (theoNgay = true)}>Chọn ngày</button></div>
  {#if theoNgay}<div class="max-w-xl"><ChonNgay bind:tu={tuNgay} bind:den={denNgay} /></div>{:else}
  <div class="flex items-center {bang ? 'gap-3' : 'justify-between'}"><button class="nut-tron" onclick={() => doi(-1)} aria-label="Tháng trước"><ChevronLeft /></button><h2 class="text-lg font-bold">Tháng {thang.slice(5)}/{thang.slice(0, 4)}</h2><button class="nut-tron" disabled={thang >= homNay().slice(0, 7)} onclick={() => doi(1)} aria-label="Tháng sau"><ChevronRight /></button></div>{/if}
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
  {:else if !tk}<Skeleton dong={4} />
  {:else}
    {#if bang}<div class="grid gap-3 sm:grid-cols-3">{#each [['m-ban', ArrowDownLeft, 'Tổng thu', thu], ['m-loi', ArrowUpRight, 'Tổng chi', tk.chi], ['m-thu', Scale, 'Thu trừ chi', con]] as const as [mau, Icon, t, so] (t)}<div class="the-mau p-4 {mau}"><div class="flex items-start justify-between gap-2"><p class="font-medium text-(--md)">{t}</p><span class="o-icon size-9"><Icon size={18} /></span></div><p class="so mt-1 text-2xl font-extrabold break-words {so < 0 ? 'text-loi' : ''}">{hienTien(so)}</p></div>{/each}</div>
    {:else}<div class="the p-3"><div class="grid grid-cols-2 gap-3"><div><p class="text-mo">Tổng thu</p><p class="so text-xl font-bold break-words text-chinh">{hienTien(thu)}</p></div><div><p class="text-mo">Tổng chi</p><p class="so text-xl font-bold break-words text-loi">{hienTien(tk.chi)}</p></div></div>
      <div class="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-vien pt-2"><span>Thu trừ chi</span><span class="so text-2xl font-extrabold {con < 0 ? 'text-loi' : ''}">{hienTien(con)}</span></div></div>{/if}
    <div class="grid grid-cols-2 gap-2 {bang ? 'max-w-xl' : ''}"><button class="nut border border-chinh bg-white text-chinh" disabled={!mang.coMang} onclick={() => (mo_ = { loai: 'thu' })}><ArrowDownLeft size={20} />Thêm thu</button><button class="nut-loi" disabled={!mang.coMang} onclick={() => (mo_ = { loai: 'chi' })}><ArrowUpRight size={20} />Thêm chi</button></div>
    <div class="flex gap-2">{#each [['', 'Tất cả'], ['thu', 'Thu'], ['chi', 'Chi']] as const as [id, ten] (id)}<button class="chip" aria-pressed={loc === id} onclick={() => (loc = id)}>{ten}</button>{/each}</div>
    {#if bang}<Bang ten="Thu chi" cot={[{ ten: 'Ngày' }, { ten: 'Loại' }, { ten: 'Khoản' }, { ten: 'Ghi chú' }, { ten: 'Người ghi' }, { ten: 'Số tiền', phai: true }]} ds={dong_} bind:trang dv="khoản" rong="min-w-[48rem]" trong="Khoảng này chưa có khoản nào">
      {#snippet dong(d)}{const thu = $derived(d.x?.loai !== 'chi')}<tr><td class="so whitespace-nowrap">{hienNgay(d.ngay)}</td><td><span class="rounded px-2 py-0.5 text-sm font-medium {thu ? 'bg-chinh-nhat text-chinh-dam' : 'bg-loi-nen text-loi'}">{thu ? 'Thu' : 'Chi'}</span></td>
        <td class="p-0!">{#if d.x}<button class="min-h-12 w-full p-3 text-left font-semibold break-words text-chinh" onclick={() => (mo_ = { loai: d.x!.loai, cu: d.x! })}>{d.x.nhom || 'Khác'}</button>{:else}<span class="block p-3">Tiền bán hàng</span>{/if}</td><td class="break-words text-mo">{d.x ? d.x.ghi_chu : `${d.don} đơn, tự lấy từ đơn hàng`}</td><td>{d.x?.expand?.nguoi_tao?.name ?? ''}</td><td class="so text-right font-semibold whitespace-nowrap {thu ? 'text-chinh' : 'text-loi'}">{thu ? '+' : '-'}{hienTien(d.x ? d.x.so_tien : d.ban)}</td></tr>{/snippet}</Bang>
    {:else}{#each nhom as [n, g] (n)}
      <h3 class="px-1 pt-1 font-bold text-mo">{hienNgay(n)}</h3>
      <div class="the divide-y divide-vien overflow-hidden">
        {#if g.don}<div class="flex items-center gap-3 p-3"><span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-chinh-nhat text-chinh"><ShoppingCart size={18} /></span><span class="flex-1">Tiền bán hàng<span class="block text-sm text-mo">{g.don} đơn</span></span><span class="so shrink-0 font-bold text-chinh">+{hienTien(g.ban)}</span></div>{/if}
        {#each g.ds as x (x.id)}<button class="flex w-full items-center gap-3 p-3 text-left" onclick={() => (mo_ = { loai: x.loai, cu: x })}><span class="flex size-9 shrink-0 items-center justify-center rounded-lg {x.loai === 'thu' ? 'bg-chinh-nhat text-chinh' : 'bg-loi-nen text-loi'}">{#if x.loai === 'thu'}<ArrowDownLeft size={18} />{:else}<ArrowUpRight size={18} />{/if}</span><span class="flex-1 break-words">{x.nhom || 'Khác'}<span class="block text-sm text-mo">{[x.ghi_chu, x.expand?.nguoi_tao?.name].filter(Boolean).join(' · ')}</span></span><span class="so shrink-0 font-bold {x.loai === 'thu' ? 'text-chinh' : 'text-loi'}">{x.loai === 'thu' ? '+' : '-'}{hienTien(x.so_tien)}</span></button>{/each}
      </div>
    {:else}<p class="p-8 text-center text-mo">Khoảng này chưa có khoản nào</p>{/each}{/if}
  {/if}
</div>
{#if mo_}<PhieuThuChi {...mo_} onDong={() => (mo_ = null)} onXong={() => { if (loc && loc !== mo_?.loai) loc = ''; mo_ = null; tai() }} />{/if}
