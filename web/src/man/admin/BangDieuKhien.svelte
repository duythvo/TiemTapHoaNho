<script lang="ts">
  import { untrack } from 'svelte'
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import CircleCheck from '@lucide/svelte/icons/circle-check'
  import FileDown from '@lucide/svelte/icons/file-down'
  import RefreshCw from '@lucide/svelte/icons/refresh-cw'
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert'
  import ChonNgay from '../../chung/ChonNgay.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import Cot from './Cot.svelte'
  import Thanh from './Thanh.svelte'
  import { chuViec, layAdmin, LOAI, lucNao, soKy, type HeThong, type TKAdmin, type Viec } from '../../lib/admin'
  import { chuLoi, laLoiMang } from '../../lib/api'
  import { di } from '../../lib/duong.svelte'
  import { conMay, congNgay, hienNgay, homNay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { ganHan, sapHet } from '../../lib/loc'
  import { taiFile } from '../../lib/tai_file'
  import { hienSo, hienTien } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  let { hien, ten }: { hien: boolean; ten: (id: string) => string } = $props()
  const KY = [['nay', 'Hôm nay'], ['qua', 'Hôm qua'], ['tuan', '7 ngày'], ['30', '30 ngày'], ['thang', 'Tháng này'], ['truoc', 'Tháng trước'], ['chon', 'Chọn ngày']] as const
  let ky = $state<(typeof KY)[number][0]>('tuan'), tu = $state(congNgay(homNay(), -6)), den = $state(homNay())
  let tk = $state.raw<TKAdmin | null>(null), ht = $state.raw<HeThong | null>(null), viec = $state.raw<Viec[]>([]), loi = $state(''), dang = $state(false), luot = 0
  function chon(k: typeof ky) {
    ky = k; const n = homNay(), dau = n.slice(0, 8) + '01', cuoiTruoc = congNgay(dau, -1)
    if (k !== 'chon') [tu, den] = { nay: [n, n], qua: [congNgay(n, -1), congNgay(n, -1)], tuan: [congNgay(n, -6), n], 30: [congNgay(n, -29), n], thang: [dau, n], truoc: [cuoiTruoc.slice(0, 8) + '01', cuoiTruoc] }[k]
  }
  async function tai() {
    const l = ++luot; loi = ''; dang = true
    try {
      const nay = homNay(), [a, b, c] = await Promise.all([layAdmin<TKAdmin>('thong-ke', { tu, den }), layAdmin<HeThong>('he-thong'), layAdmin<{ ds: Viec[] }>('nhat-ky', { tu: congNgay(nay, -30), den: nay })])
      if (l === luot) { tk = a; ht = b; viec = c.ds.slice(0, 8) }
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem số liệu' : chuLoi(e) } finally { if (l === luot) dang = false }
  }
  $effect(() => { void [tu, den]; if (hien) untrack(tai) })
  const soNgay = $derived(conMay(den, tu) + 1)
  const cot = $derived.by(() => {
    if (!tk) return []
    if (soNgay > 62) return tk.theo_thang.map((t) => ({ nhan: `${t.thang.slice(5)}/${t.thang.slice(2, 4)}`, day: `Tháng ${t.thang.slice(5)}/${t.thang.slice(0, 4)}`, tien: t.tien, so_don: t.so_don }))
    const m = new Map(tk.theo_ngay.map((x) => [x.ngay, x]))
    return Array.from({ length: soNgay }, (_, i) => { const n = congNgay(tu, i), x = m.get(n); return { nhan: `${+n.slice(8)}/${+n.slice(5, 7)}`, day: hienNgay(n), tien: x?.tien ?? 0, so_don: x?.so_don ?? 0 } })
  })
  // Giờ mở cửa thường 6 đến 21 giờ; có đơn ngoài khoảng đó thì nới ra
  const gio = $derived.by(() => { const m = new Map(tk?.theo_gio.map((x) => [x.gio, x])), g = [...m.keys()], a = Math.min(6, ...g), b = Math.max(21, ...g); return Array.from({ length: b - a + 1 }, (_, i) => ({ nhan: `${a + i}h`, day: `${a + i} giờ đến ${a + i + 1} giờ`, tien: m.get(a + i)?.tien ?? 0, so_don: m.get(a + i)?.so_don ?? 0 })) })
  const nhom = $derived.by(() => { const d = (tk?.theo_nhom ?? []).map((x) => ({ id: x.ten || '-', ten: x.ten || 'Chưa có nhóm', tien: x.tien })); return d.length > 7 ? [...d.slice(0, 6), { id: '--', ten: `${d.length - 6} nhóm khác`, tien: d.slice(6).reduce((t, x) => t + x.tien, 0) }] : d })
  const the = $derived(tk ? [
    { ten: 'Doanh thu', gt: hienTien(tk.doanh_thu), pt: soKy(tk.doanh_thu, tk.truoc.doanh_thu), so: true },
    { ten: 'Lãi bán hàng (ước tính)', gt: hienTien(tk.lai), pt: soKy(tk.lai, tk.truoc.lai), so: true, phu: tk.chua_gia_von ? `Chưa tính ${hienTien(tk.chua_gia_von)} hàng chưa ghi giá nhập` : '' },
    { ten: 'Số đơn', gt: hienSo(tk.so_don), pt: soKy(tk.so_don, tk.truoc.so_don), so: true, phu: `Trung bình ${hienTien(tk.so_don ? tk.doanh_thu / tk.so_don : 0)} mỗi đơn` },
    { ten: 'Tiền mặt', gt: hienTien(tk.doanh_thu - tk.chuyen_khoan), phu: `Chuyển khoản ${hienTien(tk.chuyen_khoan)}` },
    { ten: 'Thu trừ chi', gt: hienTien(tk.doanh_thu + tk.thu_khac - tk.chi), phu: `Đã chi ${hienTien(tk.chi)}` },
    { ten: 'Đơn đã huỷ', gt: hienSo(tk.huy.so), phu: tk.huy.so ? hienTien(tk.huy.tien) : 'Không có' }] as { ten: string; gt: string; pt?: number | null; so?: boolean; phu?: string }[] : [])
  const chuY = $derived.by(() => {
    const d: { chu: string; di: string }[] = [], qua = hang.dangBan.filter((x) => x.han_dung && x.han_dung < homNay()).length, gan = hang.dangBan.filter((x) => ganHan(x)).length - qua, het = hang.dangBan.filter(sapHet).length, lo = hang.dangBan.filter((x) => x.gia_nhap && x.gia_ban <= x.gia_nhap).length
    if (qua) d.push({ chu: `${qua} món đã quá hạn dùng`, di: 'hang/han' })
    if (gan > 0) d.push({ chu: `${gan} món gần hết hạn`, di: 'hang/han' })
    if (lo) d.push({ chu: `${lo} món bán không lãi`, di: 'admin/hang' })
    if (het) d.push({ chu: `${het} món sắp hết hàng`, di: 'admin/hang' })
    if (ht) {
      const cuoi = ht.sao_luu.ds[0]
      if (!cuoi || Date.parse(ht.bay_gio) - Date.parse(cuoi.luc) > 2 * 86400e3) d.push({ chu: cuoi ? 'Đã hơn 2 ngày chưa sao lưu' : 'Chưa có bản sao lưu nào', di: 'admin/sao-luu' })
      if (!ht.lanh) d.push({ chu: 'File dữ liệu có dấu hiệu hỏng', di: 'admin/he-thong' })
      if (ht.loi.length) d.push({ chu: `${ht.loi[0].tong} lỗi máy chủ trong 7 ngày`, di: 'admin/he-thong' })
    }
    return d
  })
  async function xuat() {
    try { const { xuatBaoCao } = await import('../../lib/excel'); await taiFile(xuatBaoCao(tk!, tu, den), `bao-cao-${tu}-den-${den}.xlsx`) } catch { toast.loi('Chưa xuất được file, thử lại giúp') }
  }
</script>
<div class="space-y-4">
  <div class="flex flex-wrap items-center gap-2">{#each KY as [id, t] (id)}<button class="chip" aria-pressed={ky === id} onclick={() => chon(id)}>{t}</button>{/each}
    <div class="ml-auto flex gap-2"><button class="nut-phu min-h-10" disabled={dang} onclick={tai}><RefreshCw size={18} class={dang ? 'animate-spin' : ''} />Tải lại</button><button class="nut-phu min-h-10" disabled={!tk} onclick={xuat}><FileDown size={18} />Xuất Excel</button></div>
    {#if ky === 'chon'}<div class="w-full max-w-md"><ChonNgay bind:tu bind:den /></div>{/if}</div>
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
  {:else if !tk}<Skeleton dong={5} />
  {:else}
    <p class="so text-mo">{tu === den ? hienNgay(tu) : `${hienNgay(tu)} – ${hienNgay(den)}`}, so với {tk.truoc.tu === tk.truoc.den ? hienNgay(tk.truoc.tu) : `${hienNgay(tk.truoc.tu)} – ${hienNgay(tk.truoc.den)}`}</p>
    <div class="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">{#each the as x (x.ten)}<div class="the p-4"><p class="text-mo">{x.ten}</p><p class="so mt-1 text-2xl font-extrabold break-words">{x.gt}</p>
      {#if x.so}<p class="so mt-1 flex items-center gap-1 text-sm {x.pt == null || !x.pt ? 'text-mo' : x.pt > 0 ? 'text-chinh' : 'text-loi'}">{#if x.pt == null}Kỳ trước chưa có để so{:else if !x.pt}Bằng kỳ trước{:else}{#if x.pt > 0}<ArrowUp size={14} class="shrink-0" />Tăng{:else}<ArrowDown size={14} class="shrink-0" />Giảm{/if} {hienSo(Math.abs(x.pt))}%{/if}</p>{/if}
      {#if x.phu}<p class="so mt-1 text-sm text-mo">{x.phu}</p>{/if}</div>{/each}</div>
    <div class="grid gap-4 xl:grid-cols-3">
      <section class="the p-4 xl:col-span-2"><h2 class="mb-4 text-lg font-bold">Doanh thu theo {soNgay > 62 ? 'tháng' : 'ngày'}</h2><Cot ds={cot} ten="Doanh thu" /></section>
      <section class="the p-4"><h2 class="mb-2 text-lg font-bold">Cần chú ý</h2>
        <ul class="divide-y divide-vien">{#each chuY as x (x.chu)}<li><button class="flex w-full items-center gap-3 py-3 text-left" onclick={() => di(x.di)}><TriangleAlert size={18} class="shrink-0 text-canh-bao" /><span class="flex-1">{x.chu}</span><ChevronRight size={18} class="shrink-0 text-mo" /></button></li>{:else}<li class="flex items-center gap-3 py-3"><CircleCheck size={18} class="shrink-0 text-chinh" />Mọi thứ đều ổn</li>{/each}</ul></section>
      <section class="the p-4"><h2 class="mb-4 text-lg font-bold">Bán theo giờ</h2><Cot ds={gio} ten="Doanh thu theo giờ" /></section>
      <section class="the p-4"><h2 class="mb-4 text-lg font-bold">Theo nhóm hàng</h2><Thanh ds={nhom} /></section>
      <section class="the p-4"><h2 class="mb-4 text-lg font-bold">Theo người bán</h2><Thanh ds={tk.theo_nguoi.map((x) => ({ id: x.id || '-', ten: x.ten || 'Không rõ', tien: x.tien, phu: `${x.so_don} đơn` }))} /></section>
      <section class="the p-4 xl:col-span-2"><h2 class="mb-2 text-lg font-bold">Bán chạy</h2><table class="w-full"><thead class="text-left text-sm text-mo"><tr><th class="w-8 py-2 font-medium">#</th><th class="py-2 font-medium">Món</th><th class="py-2 text-right font-medium">Số lượng</th><th class="py-2 text-right font-medium">Tiền</th></tr></thead>
        <tbody class="so divide-y divide-vien border-t border-vien">{#each tk.ban_chay.slice(0, 10) as b, i (b.id)}<tr><td class="py-2 text-mo">{i + 1}</td><td class="py-2 pr-3 break-words">{b.ten}</td><td class="py-2 text-right">{hienSo(b.so_luong)}</td><td class="py-2 pl-3 text-right font-semibold">{hienTien(b.tien)}</td></tr>{:else}<tr><td colspan="4" class="py-4 text-center text-mo">Chưa bán gì trong khoảng này</td></tr>{/each}</tbody></table></section>
      <section class="the p-4"><div class="flex items-center justify-between"><h2 class="text-lg font-bold">Vừa làm gần đây</h2><button class="min-h-10 px-2 font-semibold text-chinh" onclick={() => di('admin/nhat-ky')}>Xem hết</button></div>
        <ul class="divide-y divide-vien">{#each viec as v, i (i)}<li class="py-2"><p class="line-clamp-2 break-words"><span class="font-medium">{LOAI[v.loai] ?? v.loai}:</span> {chuViec(v)}</p><p class="so text-sm text-mo">{ten(v.nguoi)} · {lucNao(v.luc)}</p></li>{:else}<li class="py-4 text-center text-mo">Chưa có gì</li>{/each}</ul></section>
    </div>
  {/if}
</div>
