<script lang="ts">
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import type { RecordModel } from 'pocketbase'
  import DauTrang from '../chung/DauTrang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, goi, laLoiMang, mo, pb } from '../lib/api'
  import { lui } from '../lib/duong.svelte'
  import { gio, type Dong } from '../lib/gio.svelte'
  import { hienGio, hienNgay, ngayVN } from '../lib/han'
  import { hienTien, thanhTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let ds = $state.raw<RecordModel[] | null>(null), loi = $state(''), gui = $state(false)
  let giu = $state<RecordModel | null>(null), xoa = $state<RecordModel | null>(null), doDang = $state<RecordModel | null>(null)
  async function tai() {
    loi = ''
    try { ds = await pb.collection('don_nhap').getFullList({ sort: '-updated', expand: 'nguoi_tao,nguoi_giu', ...mo }) } catch (e) { loi = laLoiMang(e) ? 'Cần có mạng để xem đơn nháp' : chuLoi(e) }
  }
  tai()
  const tong = (r: RecordModel) => (r.dong as Dong[]).reduce((t, d) => t + thanhTien(d.gia, d.so_luong), 0)
  async function moDon(r: RecordModel, layLai = false) {
    if (gio.khoaSua) return toast.loi('Đơn đang bán chưa rõ đã lưu chưa, xử lý đơn đó trước')
    if (gio.t.dong.length) { doDang = r; return }
    gui = true
    try { await gio.moNhap(r.id, layLai); giu = null; lui('ban') } catch (e: any) {
      if (e.status === 409) { await tai(); giu = ds?.find((x) => x.id === r.id) ?? null } else { giu = null; toast.loi(chuLoi(e)); tai() }
    } finally { gui = false }
  }
  async function cat() {
    const r = doDang!
    gui = true
    try { await gio.luuNhap(gio.t.nhap?.ten_goi ?? ''); doDang = null; gui = false; await moDon(r) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false }
  }
  async function xoaDon() {
    gui = true
    try { await goi(`don-nhap/${xoa!.id}/xoa`, { phien: xoa!.phien }); xoa = null; toast.thanhCong('Đã xoá đơn nháp') } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false; xoa = null; tai() }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Đơn nháp" ve="ban" />
  <KeoTaiLai class="flex-1 p-2" onTaiLai={tai}>
    {#if loi}<div class="p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
    {:else if !ds}<Skeleton dong={4} />
    {:else}
      <div class="space-y-2">
        {#each ds as r (r.id)}
          <div class="the flex items-stretch">
            <button class="flex-1 p-3 text-left" disabled={gui} onclick={() => moDon(r)}>
              <span class="block text-lg font-bold break-words">{r.ten_goi || 'Không tên'}</span>
              <span class="so block text-xl font-bold text-chinh">{hienTien(tong(r))} <span class="text-base font-normal text-mo">· {r.dong.length} món</span></span>
              <span class="block text-base text-mo">{r.expand?.nguoi_tao?.name ?? ''} · {hienGio(r.updated)} {hienNgay(ngayVN(r.updated))}</span>
              {#if r.nguoi_giu}<span class="block text-base text-canh-bao">{r.expand?.nguoi_giu?.name} đang mở</span>{/if}
            </button>
            <button class="flex w-14 items-center justify-center text-mo" onclick={() => (xoa = r)} aria-label="Xoá nháp {r.ten_goi}"><Trash2 /></button>
          </div>
        {:else}<p class="p-8 text-center text-mo">Chưa có đơn nháp nào. Đang bán dở thì bấm Lưu nháp, máy nào cũng mở ra làm tiếp được.</p>{/each}
      </div>
    {/if}
  </KeoTaiLai>
</div>
{#if giu}
  <HopThoai tieuDe="{giu.expand?.nguoi_giu?.name ?? 'Máy khác'} đang mở đơn này" onDong={() => (giu = null)}>
    <p class="mb-3">Vẫn lấy thì máy kia không bán đơn này được nữa.</p>
    <button class="nut-chinh w-full" disabled={gui} onclick={() => moDon(giu!, true)}>Vẫn lấy đơn này</button>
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
    <button class="nut-loi w-full" disabled={gui} onclick={xoaDon}>Xoá</button>
  </HopThoai>
{/if}
