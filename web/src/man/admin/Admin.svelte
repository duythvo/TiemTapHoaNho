<script lang="ts">
  import { untrack, type Component } from 'svelte'
  import Activity from '@lucide/svelte/icons/activity'
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right'
  import DatabaseBackup from '@lucide/svelte/icons/database-backup'
  import FileSpreadsheet from '@lucide/svelte/icons/file-spreadsheet'
  import History from '@lucide/svelte/icons/history'
  import Landmark from '@lucide/svelte/icons/landmark'
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard'
  import LogOut from '@lucide/svelte/icons/log-out'
  import Package from '@lucide/svelte/icons/package'
  import ReceiptText from '@lucide/svelte/icons/receipt-text'
  import Store from '@lucide/svelte/icons/store'
  import Tags from '@lucide/svelte/icons/tags'
  import Users from '@lucide/svelte/icons/users'
  import HopThoai from '../../chung/HopThoai.svelte'
  import { layAdmin, type TaiKhoan as TK } from '../../lib/admin'
  import { chuLoi, dangXuat } from '../../lib/api'
  import { di, thay } from '../../lib/duong.svelte'
  import { phien } from '../../lib/mang.svelte'
  import DanhSachHang from '../quan_ly/DanhSachHang.svelte'
  import NhomHang from '../quan_ly/NhomHang.svelte'
  import ThuChi from '../quan_ly/ThuChi.svelte'
  import BangDieuKhien from './BangDieuKhien.svelte'
  import DonHang from './DonHang.svelte'
  import HeThong from './HeThong.svelte'
  import NhatKy from './NhatKy.svelte'
  import SaoLuu from './SaoLuu.svelte'
  import TaiKhoan from './TaiKhoan.svelte'
  let { muc = '', hien }: { muc?: string; hien: boolean } = $props()
  // di: trang có ô nhập dở nên mở chồng lên, quay lại thì được hỏi trước khi bỏ
  const MENU: { ten: string; o: { id: string; mau: string; ten: string; Icon: Component; di?: string }[] }[] = [
    { ten: 'Số liệu', o: [{ id: '', mau: 'm-ban', ten: 'Tổng quan', Icon: LayoutDashboard }, { id: 'don', mau: 'm-don', ten: 'Đơn hàng', Icon: ReceiptText }, { id: 'thu-chi', mau: 'm-thu', ten: 'Thu chi', Icon: ArrowLeftRight }] },
    { ten: 'Hàng hoá', o: [{ id: 'hang', mau: 'm-hang', ten: 'Danh sách hàng', Icon: Package }, { id: 'nhom', mau: 'm-hang', ten: 'Nhóm hàng', Icon: Tags }, { id: 'excel', mau: 'm-hang', ten: 'Nhập từ Excel', Icon: FileSpreadsheet, di: 'quan-ly/import' }] },
    { ten: 'Hệ thống', o: [{ id: 'tai-khoan', mau: 'm-nguoi', ten: 'Tài khoản', Icon: Users }, { id: 'nhat-ky', mau: 'm-don', ten: 'Nhật ký', Icon: History }, { id: 'sao-luu', mau: 'm-ban', ten: 'Sao lưu', Icon: DatabaseBackup }, { id: 'he-thong', mau: 'm-he', ten: 'Máy chủ', Icon: Activity }, { id: 'qr', mau: 'm-lai', ten: 'Ngân hàng, mã QR', Icon: Landmark, di: 'quan-ly/qr' }] }]
  const dang = $derived(MENU.flatMap((n) => n.o).find((x) => !x.di && x.id === muc) ?? MENU[0].o[0])
  let tk = $state.raw<TK[]>([]), loiTk = $state(''), hoi = $state(false), thanh: HTMLElement
  async function taiTk() { loiTk = ''; try { tk = (await layAdmin<{ ds: TK[] }>('tai-khoan')).ds } catch (e) { loiTk = chuLoi(e) } }
  $effect(() => { if (hien) untrack(taiTk) })
  // Màn hẹp: menu là một hàng ngang, mục đang mở phải nằm trong tầm nhìn
  $effect(() => { void dang; if (hien) thanh.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) })
  const ten = $derived.by(() => { const m = new Map(tk.map((x) => [x.id, x.name])); return (id: string) => m.get(id) ?? (id ? 'Đã xoá' : 'Máy chủ') })
</script>
<div class="flex h-full flex-col lg:flex-row">
  <nav bind:this={thanh} aria-label="Quản trị" class="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-vien bg-white p-2 lg:w-60 lg:flex-col lg:items-stretch lg:overflow-x-visible lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-3">
    <div class="hidden items-center gap-3 px-2 pt-1 pb-3 lg:flex"><span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-chinh text-white"><Store size={22} /></span><div><p class="font-bold">Tiệm tạp hoá</p><p class="text-sm text-mo">Trang quản trị</p></div></div>
    {#each MENU as n (n.ten)}<p class="mt-3 mb-1 hidden px-3 text-sm font-medium text-mo lg:block">{n.ten}</p>
      {#each n.o as x (x.id)}<button class="flex min-h-10 shrink-0 items-center gap-3 rounded-xl px-3 text-left font-medium whitespace-nowrap {x.mau} {dang === x ? 'bg-(--mn) font-semibold text-(--md)' : 'hover:bg-stone-100'}" aria-current={dang === x ? 'page' : undefined} onclick={() => { if (dang !== x) di(x.di ?? (x.id ? 'admin/' + x.id : 'admin')) }}><x.Icon size={20} class="shrink-0 text-(--m)" />{x.ten}</button>{/each}{/each}
    <div class="flex shrink-0 gap-1 lg:mt-auto lg:flex-col lg:border-t lg:border-vien lg:pt-3">
      <button class="flex min-h-10 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap text-chinh hover:bg-stone-100" onclick={() => di('ban')}><Store size={20} class="shrink-0" />Vào app bán hàng</button>
      <button class="flex min-h-10 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap text-mo hover:bg-stone-100" onclick={() => (hoi = true)}><LogOut size={20} class="shrink-0" />Đăng xuất</button></div>
  </nav>
    <div class="cuon min-h-0 flex-1"><div class="mx-auto max-w-[100rem] p-3 lg:p-6 {dang.mau}"><div class="mb-4 flex items-center gap-3"><span class="o-icon"><dang.Icon size={22} /></span><h1 class="text-2xl font-bold">{dang.ten}</h1></div>
      {#if dang.id === ''}<BangDieuKhien {hien} {ten} />
      {:else if dang.id === 'don'}<DonHang {hien} {tk} />
      {:else if dang.id === 'hang'}<DanhSachHang />
      {:else if dang.id === 'nhom'}<NhomHang bang />
      {:else if dang.id === 'thu-chi'}<ThuChi bang />
      {:else if dang.id === 'nhat-ky'}<NhatKy {tk} {ten} />
      {:else if dang.id === 'sao-luu'}<SaoLuu />
      {:else if dang.id === 'he-thong'}<HeThong />
      {:else if loiTk}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loiTk}</p><button class="nut-phu" onclick={taiTk}>Thử lại</button></div>
      {:else}<TaiKhoan ds={tk} taiLai={taiTk} />{/if}
    </div></div>
</div>
{#if hoi}<HopThoai tieuDe="Đăng xuất?" onDong={() => (hoi = false)}><p class="mb-3">Đang dùng tài khoản {phien.nguoi?.name}. Lần sau phải gõ lại tên và mật khẩu.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoi = false)}>Không</button><button class="nut-loi" onclick={() => { dangXuat(); thay('ban') }}>Đăng xuất</button></div></HopThoai>{/if}
