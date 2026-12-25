<script lang="ts">
  import { untrack } from 'svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { chuLoi, laLoiMang } from '../../lib/api'
  import { di } from '../../lib/duong.svelte'
  import { chuHan, conMay, congNgay, hienNgay, homNay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { ganHan, sapHet } from '../../lib/loc'
  import { layThongKe, type TK } from '../../lib/thong_ke'
  import { hienSo, hienTien } from '../../lib/tien'
  let ky = $state<'nay' | 'tuan' | 'thang' | 'chon'>('tuan'), tu = $state(congNgay(homNay(), -6)), den = $state(homNay())
  let tk = $state.raw<TK | null>(null), loi = $state(''), luot = 0
  const KY = [['nay', 'Hôm nay'], ['tuan', '7 ngày'], ['thang', 'Tháng này'], ['chon', 'Chọn ngày']] as const
  function chon(k: typeof ky) { ky = k; const n = homNay(); if (k !== 'chon') { den = n; tu = k === 'nay' ? n : k === 'tuan' ? congNgay(n, -6) : n.slice(0, 8) + '01' } }
  async function tai() {
    const l = ++luot; loi = ''
    if (tu > den) { loi = 'Ngày bắt đầu phải trước ngày kết thúc'; return }
    try { const r = await layThongKe(tu, den); if (l === luot) tk = r } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem số liệu' : chuLoi(e) }
  }
  $effect(() => { void [tu, den]; untrack(tai) })
  // Ngày không bán vẫn hiện cột trống
  const cot = $derived.by(() => {
    if (!tk) return []
    const so = conMay(den, tu) + 1
    if (so > 31) return tk.theo_thang.map((t) => ({ nhan: `${t.thang.slice(5)}/${t.thang.slice(2, 4)}`, day: `Tháng ${t.thang.slice(5)}/${t.thang.slice(0, 4)}`, tien: t.tien }))
    const m = new Map(tk.theo_ngay.map((x) => [x.ngay, x.tien]))
    return Array.from({ length: so }, (_, i) => { const n = congNgay(tu, i); return { nhan: String(+n.slice(8)), day: hienNgay(n), tien: m.get(n) ?? 0 } })
  })
  const cao = $derived(Math.max(1, ...cot.map((c) => c.tien)))
  const het = $derived(hang.ds.filter(sapHet).sort((a, b) => a.ton - b.ton)), han = $derived(hang.ds.filter((x) => ganHan(x)).sort((a, b) => (a.han_dung < b.han_dung ? -1 : 1)))
  const giaTri = $derived(hang.ds.reduce((t, x) => t + Math.max(0, x.ton) * x.gia_nhap, 0)), chuaGia = $derived(hang.dangBan.filter((x) => !x.gia_nhap).length)
</script>
<div class="space-y-4">
  <div class="flex flex-wrap gap-2">{#each KY as [id, ten] (id)}<button onclick={() => chon(id)} aria-pressed={ky === id} class="min-h-11 rounded-xl border px-4 text-base font-medium {ky === id ? 'border-chinh bg-chinh-nhat text-chinh-dam' : 'border-vien bg-white'}">{ten}</button>{/each}
    {#if ky === 'chon'}<div class="flex w-full flex-wrap gap-2 sm:w-auto"><input type="date" class="o flex-1 basis-36" aria-label="Từ ngày" bind:value={tu} /><input type="date" class="o flex-1 basis-36" aria-label="Đến ngày" bind:value={den} /></div>{/if}</div>
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
  {:else if !tk}<Skeleton dong={3} />
  {:else}
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <div class="the p-3"><p class="text-mo">Doanh thu</p><p class="so text-2xl font-extrabold break-words text-chinh">{hienTien(tk.doanh_thu)}</p></div>
      <div class="the p-3"><p class="text-mo">Số hoá đơn</p><p class="so text-2xl font-extrabold">{hienSo(tk.so_don)}</p></div>
      <div class="the p-3"><p class="text-mo">Lãi bán hàng (ước tính)</p><p class="so text-2xl font-extrabold break-words {tk.lai < 0 ? 'text-loi' : ''}">{hienTien(tk.lai)}</p>{#if tk.chua_gia_von}<p class="text-sm text-mo">Chưa tính {hienTien(tk.chua_gia_von)} tiền hàng chưa ghi giá nhập</p>{/if}</div>
      <div class="the p-3"><p class="text-mo">Tiền mặt</p><p class="so text-2xl font-extrabold break-words">{hienTien(tk.doanh_thu - tk.chuyen_khoan)}</p><p class="so text-sm text-mo">Chuyển khoản {hienTien(tk.chuyen_khoan)}</p></div>
      <div class="the col-span-2 p-3 sm:col-span-1"><p class="text-mo">Giá trị hàng tồn (ước tính)</p><p class="so text-2xl font-extrabold break-words">{hienTien(giaTri)}</p>{#if chuaGia}<p class="text-base text-mo">Chưa tính {chuaGia} món chưa có giá nhập</p>{/if}</div>
    </div>
    <section class="the p-3"><div class="flex items-center justify-between"><h2 class="text-lg font-bold">Thu chi</h2><button class="min-h-10 px-2 font-semibold text-chinh" onclick={() => di('quan-ly/thu-chi')}>Xem sổ</button></div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 [&>dd]:text-right [&>dd]:font-semibold"><dt>Tiền bán hàng</dt><dd class="so text-chinh">+{hienTien(tk.doanh_thu)}</dd>
        {#each tk.thu_chi as x (x.loai + x.nhom)}<dt class="break-words">{x.nhom || 'Khác'}</dt><dd class="so {x.loai === 'thu' ? 'text-chinh' : 'text-loi'}">{x.loai === 'thu' ? '+' : '-'}{hienTien(x.tien)}</dd>{/each}
        <dt class="border-t border-vien pt-1.5 font-semibold">Thu trừ chi</dt><dd class="so border-t border-vien pt-1.5 text-lg">{hienTien(tk.doanh_thu + tk.thu_khac - tk.chi)}</dd></dl></section>
    <section class="the p-4"><h2 class="mb-1 text-lg font-bold">Doanh thu theo {conMay(den, tu) + 1 > 31 ? 'tháng' : 'ngày'}</h2><p class="so mb-3 text-base text-mo">Cao nhất {hienTien(Math.max(0, ...cot.map((c) => c.tien)))}</p>
      <div class="flex h-44 items-end gap-0.5 sm:gap-1">{#each cot as c, i (c.day)}<div class="group flex h-full flex-1 flex-col items-center justify-end" title="{c.day}: {hienTien(c.tien)}"><div class="w-full max-w-10 rounded-t bg-chinh group-hover:bg-chinh-dam" style:height="{(c.tien / cao) * 85}%"></div><span class="so mt-1 h-5 text-xs text-mo">{cot.length <= 12 || i % 5 === 0 ? c.nhan : ''}</span></div>{/each}</div></section>
    <div class="grid gap-3 lg:grid-cols-3">
      <section class="the p-4"><h2 class="mb-2 text-lg font-bold">Bán chạy</h2><ol class="divide-y divide-vien">{#each tk.ban_chay as b, i (b.id)}<li class="flex gap-2 py-2"><span class="w-6 shrink-0 text-mo">{i + 1}</span><span class="flex-1 break-words">{b.ten}<span class="block text-base text-mo">{hienSo(b.so_luong)} đã bán</span></span><span class="so shrink-0 font-semibold">{hienTien(b.tien)}</span></li>{:else}<li class="py-4 text-center text-mo">Chưa bán gì trong khoảng này</li>{/each}</ol></section>
      <section class="the p-4"><h2 class="mb-2 text-lg font-bold">Gần hết hạn ({han.length})</h2><ul class="divide-y divide-vien">{#each han.slice(0, 20) as x (x.id)}<li class="flex gap-2 py-2"><span class="flex-1 break-words">{x.ten}</span><span class="shrink-0 font-semibold {conMay(x.han_dung) < 0 ? 'text-loi' : 'text-canh-bao'}">{chuHan(conMay(x.han_dung))}</span></li>{:else}<li class="py-4 text-center text-mo">Không có</li>{/each}</ul>{#if han.length}<button class="nut-phu mt-2 w-full" onclick={() => di('hang/han')}>Xử lý hàng gần hết hạn</button>{/if}</section>
      <section class="the p-4"><h2 class="mb-2 text-lg font-bold">Sắp hết ({het.length})</h2><ul class="divide-y divide-vien">{#each het.slice(0, 20) as x (x.id)}<li class="flex gap-2 py-2"><span class="flex-1 break-words">{x.ten}</span><span class="so shrink-0 font-semibold text-canh-bao">{hienSo(x.ton)} {x.don_vi}</span></li>{:else}<li class="py-4 text-center text-mo">Không có</li>{/each}</ul></section>
    </div>
  {/if}
</div>
