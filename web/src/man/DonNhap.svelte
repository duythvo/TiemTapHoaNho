<script lang="ts">
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import type { RecordModel } from 'pocketbase'
  import Bang from '../chung/Bang.svelte'
  import CuonThem from '../chung/CuonThem.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, goi, laLoiMang, mo, pb } from '../lib/api'
  import { di, thay } from '../lib/duong.svelte'
  import { gio, type Dong } from '../lib/gio.svelte'
  import { conMay, hienGio, hienNgay, homNay, ngayVN } from '../lib/han'
  import { demNhap } from '../lib/nhap.svelte'
  import { hienSo, hienTien, thanhTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  import { coDong } from '../lib/trang'
  // bang: bảng có số trang ở trang quản trị
  // nhung: nằm trong tab Đơn hàng, ô tìm ở ngoài truyền vào
  let { bang = false, nhung = false, hien = true, chu = '' }: { bang?: boolean; nhung?: boolean; hien?: boolean; chu?: string } = $props()
  const MOI = 30
  let ds = $state.raw<RecordModel[] | null>(null), conNua = $state(false), dang = $state(false), loi = $state(''), gui = $state(false), luot = 0
  let giu = $state<RecordModel | null>(null), xoa = $state<RecordModel | null>(null), doDang = $state<{ r: RecordModel; veLuoi: boolean } | null>(null)
  let trang = $state(1), moi = $state(coDong()), tongSo = $state(0)
  let veLuoi = false, chuCu = ''
  async function tai(lai = true) {
    if (dang && !lai) return
    // Cùng chữ tìm thì tải lại đúng số đang hiện, không mất chỗ đang lướt
    const so = lai && chu === chuCu ? Math.min(500, Math.max(MOI, ds?.length ?? 0)) : MOI
    chuCu = chu
    const l = ++luot, c = lai ? undefined : ds?.at(-1), d: string[] = []
    dang = true; loi = ''
    if (chu.trim()) d.push(pb.filter('(ten_goi ~ {:m} || dong ~ {:m})', { m: chu.trim() }))
    if (c) d.push(pb.filter('(updated < {:t} || (updated = {:t} && id < {:i}))', { t: c.updated, i: c.id }))
    try {
      const r = await pb.collection('don_nhap').getList(bang ? trang : 1, bang ? moi : so, { skipTotal: !bang, sort: '-updated,-id', filter: d.join(' && '), expand: 'nguoi_tao,nguoi_giu', ...mo })
      if (l !== luot) return
      ds = lai ? r.items : [...(ds ?? []), ...r.items]; conNua = r.items.length === so; tongSo = r.totalItems
    } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem đơn nháp' : chuLoi(e) } finally { if (l === luot) dang = false }
    if (lai) demNhap()
  }
  $effect.pre(() => { void chu; trang = 1 })
  $effect(() => { void [trang, moi]; if (!hien) return; const h = setTimeout(() => tai(), chu ? 300 : 0); return () => clearTimeout(h) })
  // Máy khác vừa lưu nháp hoặc vừa bán: mở lại app là thấy ngay
  $effect(() => { const lai = () => { if (hien && !document.hidden) tai() }; document.addEventListener('visibilitychange', lai); return () => document.removeEventListener('visibilitychange', lai) })
  const tong = (r: RecordModel) => { const t = (r.dong as Dong[]).reduce((t, d) => t + thanhTien(d.gia, d.so_luong), 0); return t - Math.min(t, r.them?.giam_gia ?? 0) }
  const cho = (r: RecordModel) => conMay(homNay(), ngayVN(r.updated))
  /** ve: về lưới hàng để thêm món; không thì vào thẳng trang thanh toán. */
  async function moDon(r: RecordModel, ve = false, layLai = false) {
    veLuoi = ve
    if (gio.khoaSua) return toast.loi('Đơn đang bán chưa rõ đã lưu chưa, xử lý đơn đó trước')
    if (gio.t.nhap?.id === r.id && !layLai) { thay('ban'); if (!ve) di('ban/xac-nhan'); return } // đang mở sẵn trên máy này
    if (gio.t.dong.length) { doDang = { r, veLuoi: ve }; return }
    gui = true
    try { await gio.moNhap(r.id, layLai); giu = null; demNhap(); thay('ban'); if (!ve) di('ban/xac-nhan') } catch (e: any) {
      if (e.status === 409) { await tai(); giu = ds?.find((x) => x.id === r.id) ?? null } else { giu = null; toast.loi(chuLoi(e)); tai() }
    } finally { gui = false }
  }
  async function cat() {
    const { r, veLuoi: ve } = doDang!
    gui = true
    try { await gio.luuNhap(gio.t.nhap?.ten_goi ?? ''); doDang = null; gui = false; await moDon(r, ve) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false }
  }
  async function xoaDon() {
    gui = true
    try { await goi(`don-nhap/${xoa!.id}/xoa`, { phien: xoa!.phien }); xoa = null; toast.thanhCong('Đã xoá đơn nháp') } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false; xoa = null; tai() }
  }
</script>
{#if bang}
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={() => tai()}>Thử lại</button></div>
  {:else if !ds}<Skeleton dong={4} />
  {:else}<Bang ten="Đơn nháp" cot={[{ ten: 'Tên gọi' }, { ten: 'Món' }, { ten: 'Người lưu' }, { ten: 'Lúc' }, { ten: 'Trạng thái' }, { ten: 'Tiền', phai: true }, { ten: 'Thao tác', an: true }]} {ds} tong={tongSo} bind:trang bind:moi {dang} dv="đơn" rong="min-w-[64rem]" trong={chu ? 'Không có đơn nháp nào khớp' : 'Chưa có đơn nháp nào'}>
    {#snippet dong(r)}<tr><td class="font-semibold break-words">{r.ten_goi || r.them?.ten_khach || 'Không tên'}</td><td class="w-1/3"><span class="line-clamp-2 break-words text-mo">{(r.dong as Dong[]).map((d) => (d.so_luong === 1 ? '' : hienSo(d.so_luong) + ' ') + d.ten).join(', ')}</span></td><td>{r.expand?.nguoi_tao?.name ?? ''}</td><td class="so whitespace-nowrap">{hienGio(r.updated)} {hienNgay(ngayVN(r.updated))}{#if cho(r) >= 3}<span class="block text-sm text-canh-bao">Để {cho(r)} ngày rồi</span>{/if}</td>
      <td class="whitespace-nowrap {r.nguoi_giu ? 'text-sky-800' : 'text-mo'}">{r.nguoi_giu ? `${r.expand?.nguoi_giu?.name ?? 'Máy khác'} đang mở` : 'Đang chờ'}</td><td class="so text-right font-semibold whitespace-nowrap">{hienTien(tong(r))}</td><td class="py-1!"><span class="flex justify-end gap-2"><button class="nut-phu min-h-10" disabled={gui} onclick={() => moDon(r)}>Mở</button><button class="nut-tron size-10 text-loi" disabled={gui} onclick={() => (xoa = r)} aria-label="Xoá nháp {r.ten_goi}"><Trash2 size={20} /></button></span></td></tr>{/snippet}</Bang>{/if}
{:else}<div class="flex h-full flex-col">
  {#if !nhung}<DauTrang tieuDe="Đơn nháp" ve="ban" />{/if}
  <KeoTaiLai class="flex-1 p-2 {nhung ? 'pb-20' : ''}" onTaiLai={() => tai()}>
    {#if loi && !ds}<div class="p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={() => tai()}>Thử lại</button></div>
    {:else if !ds}<Skeleton dong={4} />
    {:else}
      <div class="space-y-2">
        {#each ds as r (r.id)}
          <div class="the p-3 [contain-intrinsic-size:auto_9rem] [content-visibility:auto]">
            <button class="block w-full text-left" disabled={gui} onclick={() => moDon(r)}>
              <span class="flex items-start gap-2"><span class="flex-1 truncate font-semibold">{r.ten_goi || r.them?.ten_khach || 'Không tên'}</span><span class="shrink-0 rounded px-2 py-0.5 text-sm font-medium {r.nguoi_giu ? 'bg-sky-100 text-sky-800' : 'bg-canh-bao-nen text-canh-bao'}">{r.nguoi_giu ? `${r.expand?.nguoi_giu?.name ?? 'Máy khác'} đang mở` : 'Đơn nháp'}</span></span>
              <span class="flex justify-between gap-2 text-sm text-mo"><span class="truncate">{hienGio(r.updated)} {hienNgay(ngayVN(r.updated))} · {r.expand?.nguoi_tao?.name ?? ''}</span>{#if cho(r) >= 3}<span class="shrink-0 text-canh-bao">Để {cho(r)} ngày rồi</span>{/if}</span>
              <span class="mt-1 line-clamp-2 break-words text-mo">{(r.dong as Dong[]).map((d) => (d.so_luong === 1 ? '' : hienSo(d.so_luong) + ' ') + d.ten).join(', ')}</span>
              <span class="flex flex-wrap items-baseline justify-between gap-x-2 pt-1"><span class="text-mo">{r.dong.length} món</span><span class="so text-lg font-bold">{hienTien(tong(r))}</span></span>
            </button>
            <div class="mt-2 grid grid-cols-[auto_1fr_1fr] gap-2 border-t border-vien pt-2">
              <button class="nut-tron -ml-2 text-mo" disabled={gui} onclick={() => (xoa = r)} aria-label="Xoá nháp {r.ten_goi}"><Trash2 size={20} /></button>
              <button class="nut-phu px-2" disabled={gui} onclick={() => moDon(r, true)}>Thêm món</button><button class="nut-chinh px-2" disabled={gui} onclick={() => moDon(r)}>Thanh toán</button>
            </div>
          </div>
        {:else}<p class="p-8 text-center text-mo">{chu ? 'Không có đơn nháp nào khớp.' : 'Chưa có đơn nháp nào.'} Đang bán dở thì bấm Lưu nháp, máy nào cũng mở ra làm tiếp được.</p>{/each}
      </div>
      <CuonThem conNua={conNua && ds.length > 0} {loi} dangTai={dang} taiThem={() => tai(false)} />
    {/if}
  </KeoTaiLai>
</div>{/if}
{#if giu}
  <HopThoai tieuDe="{giu.expand?.nguoi_giu?.name ?? 'Máy khác'} đang mở đơn này" onDong={() => (giu = null)}>
    <p class="mb-3">Vẫn lấy thì máy kia không bán đơn này được nữa.</p>
    <button class="nut-chinh w-full" disabled={gui} onclick={() => moDon(giu!, veLuoi, true)}>Vẫn lấy đơn này</button>
  </HopThoai>
{/if}
{#if doDang}
  <HopThoai tieuDe="Đang có đơn bán dở" onDong={() => (doDang = null)}>
    <p class="mb-3">Lưu nháp đơn đang bán ({gio.t.dong.length} món) rồi mở đơn này?</p>
    <button class="nut-chinh w-full" disabled={gui} onclick={cat}>Lưu nháp rồi mở</button>
  </HopThoai>
{/if}
{#if xoa}
  <HopThoai tieuDe="Xoá đơn nháp này?" onDong={() => (xoa = null)}>
    <p class="mb-3 break-words">{xoa.ten_goi || 'Không tên'} · {hienTien(tong(xoa))}{xoa.nguoi_giu ? `. ${xoa.expand?.nguoi_giu?.name} đang mở đơn này.` : ''}</p>
    <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (xoa = null)}>Không</button><button class="nut-loi" disabled={gui} onclick={xoaDon}>Xoá</button></div>
  </HopThoai>
{/if}
