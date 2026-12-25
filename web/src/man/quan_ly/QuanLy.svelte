<script lang="ts">
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right'
  import CalendarClock from '@lucide/svelte/icons/calendar-clock'
  import ChartColumn from '@lucide/svelte/icons/chart-column'
  import ClipboardCheck from '@lucide/svelte/icons/clipboard-check'
  import FileSpreadsheet from '@lucide/svelte/icons/file-spreadsheet'
  import Landmark from '@lucide/svelte/icons/landmark'
  import LogOut from '@lucide/svelte/icons/log-out'
  import NotepadText from '@lucide/svelte/icons/notepad-text'
  import Package from '@lucide/svelte/icons/package'
  import PackagePlus from '@lucide/svelte/icons/package-plus'
  import QrCode from '@lucide/svelte/icons/qr-code'
  import ReceiptText from '@lucide/svelte/icons/receipt-text'
  import ScanBarcode from '@lucide/svelte/icons/scan-barcode'
  import ShieldCheck from '@lucide/svelte/icons/shield-check'
  import Store from '@lucide/svelte/icons/store'
  import Table from '@lucide/svelte/icons/table'
  import Tags from '@lucide/svelte/icons/tags'
  import DauTrang from '../../chung/DauTrang.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import SuaSo from '../../chung/SuaSo.svelte'
  import { dangXuat } from '../../lib/api'
  import { di, thay } from '../../lib/duong.svelte'
  import { hang } from '../../lib/hang.svelte'
  import { phien } from '../../lib/mang.svelte'
  import { hienQR } from '../../lib/qr.svelte'
  import DanhSachHang from './DanhSachHang.svelte'
  import NhomHang from './NhomHang.svelte'
  import ThanhToan from './ThanhToan.svelte'
  import ThuChi from './ThuChi.svelte'
  import TongQuan from './TongQuan.svelte'
  let { muc = '', hien = true }: { muc?: string; hien?: boolean } = $props()
  let hoi = $state(false), thu = $state(false)
  const TEN: Record<string, string> = { 'bao-cao': 'Báo cáo', 'thu-chi': 'Thu chi', hang: 'Bảng hàng hoá', nhom: 'Nhóm hàng', import: 'Nhập từ Excel', qr: 'Ngân hàng, mã QR' }
  const MAU = { do: 'bg-red-100 text-red-700', cam: 'bg-amber-100 text-amber-700', la: 'bg-green-100 text-green-700', tim: 'bg-violet-100 text-violet-700', lam: 'bg-sky-100 text-sky-700' }
  const NHOM = $derived([
    { ten: 'Bán hàng', o: [
      { ten: 'Bán hàng', Icon: Store, mau: MAU.do, bam: () => di('ban') }, { ten: 'Quét bán', Icon: ScanBarcode, mau: MAU.la, bam: () => di('ban/quet') },
      { ten: 'Đơn hàng', Icon: ReceiptText, mau: MAU.cam, bam: () => di('hoa-don') }, { ten: 'Đơn nháp', Icon: NotepadText, mau: MAU.lam, bam: () => di('ban/nhap') }] },
    { ten: 'Tiền nong', o: [
      { ten: 'Báo cáo', Icon: ChartColumn, mau: MAU.la, bam: () => di('quan-ly/bao-cao') }, { ten: 'Thu chi', Icon: ArrowLeftRight, mau: MAU.tim, bam: () => di('quan-ly/thu-chi') },
      { ten: 'Thu tiền nhanh', Icon: QrCode, mau: MAU.cam, bam: () => (thu = true) }, { ten: 'Ngân hàng', Icon: Landmark, mau: MAU.lam, bam: () => di('quan-ly/qr') }] },
    { ten: 'Kho hàng', o: [
      { ten: 'Sản phẩm', Icon: Package, mau: MAU.cam, bam: () => di('hang') }, { ten: 'Nhập hàng', Icon: PackagePlus, mau: MAU.la, bam: () => di('hang/quet') },
      { ten: 'Kiểm kho', Icon: ClipboardCheck, mau: MAU.lam, bam: () => di('hang/quet-kiem') }, { ten: 'Hạn dùng', Icon: CalendarClock, mau: MAU.do, bam: () => di('hang/han'), so: hang.soGanHan },
      { ten: 'Nhóm hàng', Icon: Tags, mau: MAU.cam, bam: () => di('quan-ly/nhom') }, { ten: 'Bảng hàng', Icon: Table, mau: MAU.tim, bam: () => di('quan-ly/hang') }, { ten: 'Nhập Excel', Icon: FileSpreadsheet, mau: MAU.la, bam: () => di('quan-ly/import') }] },
    ...(phien.nguoi?.la_admin ? [{ ten: 'Hệ thống', o: [{ ten: 'Quản trị', Icon: ShieldCheck, mau: MAU.la, bam: () => di('admin') }] }] : [])
  ] as { ten: string; o: { ten: string; Icon: typeof Store; mau: string; bam: () => void; so?: number }[] }[])
</script>
<div class="flex h-full flex-col">
  {#if TEN[muc]}<DauTrang tieuDe={TEN[muc]} ve="quan-ly" />
  {:else}<header class="flex shrink-0 items-center border-b border-vien bg-white pl-3"><h1 class="flex-1 text-xl font-bold">Quản lý</h1><button class="nut text-base text-mo" onclick={() => (hoi = true)} aria-label="Đăng xuất"><span class="max-w-28 truncate">{phien.nguoi?.name}</span><LogOut size={20} class="shrink-0" /></button></header>{/if}
  <div class="cuon flex-1"><div class="mx-auto max-w-6xl p-3">
    {#if muc === 'hang'}<DanhSachHang />
    {:else if muc === 'import'}{#await import('./ImportExcel.svelte') then m}<m.default />{:catch}<p class="p-6 text-center">Cần có mạng để mở trang này.</p>{/await}
    {:else if muc === 'nhom'}<NhomHang />
    {:else if muc === 'qr'}<ThanhToan />
    {:else if muc === 'thu-chi'}<ThuChi />
    {:else if muc === 'bao-cao'}<TongQuan {hien} />
    {:else}
      <div class="mx-auto max-w-3xl pb-6">{#each NHOM as n (n.ten)}
        <h2 class="mt-3 mb-2 px-1 text-lg font-semibold first:mt-0">{n.ten}</h2>
        <div class="the grid gap-y-2 p-2 grid-cols-4">{#each n.o as x (x.ten)}
          <button class="flex flex-col items-center gap-1.5 rounded-xl p-2 active:bg-stone-100" onclick={x.bam}><span class="relative flex size-12 items-center justify-center rounded-xl {x.mau}"><x.Icon size={24} />{#if x.so}<span class="absolute -top-1 -right-1 min-w-4 rounded-full bg-loi px-1 text-center text-[10px] leading-4 font-bold text-white">{x.so}</span>{/if}</span><span class="text-center leading-tight">{x.ten}</span></button>{/each}</div>
      {/each}</div>
    {/if}
  </div></div>
</div>
{#if thu}<SuaSo tieuDe="Thu bao nhiêu?" kieu="tien" choKhong dau={0} onDong={() => (thu = false)} onXong={(n) => { thu = false; hienQR(n) }} />{/if}
{#if hoi}<HopThoai tieuDe="Đăng xuất?" onDong={() => (hoi = false)}><p class="mb-3">Lần sau phải gõ lại tên và mật khẩu.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoi = false)}>Không</button><button class="nut-loi" onclick={() => { dangXuat(); thay('ban') }}>Đăng xuất</button></div></HopThoai>{/if}
