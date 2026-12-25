<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out'
  import HopThoai from '../../chung/HopThoai.svelte'
  import { dangXuat } from '../../lib/api'
  import { duong, thay } from '../../lib/duong.svelte'
  import { phien } from '../../lib/mang.svelte'
  import DanhSachHang from './DanhSachHang.svelte'
  import ThanhToan from './ThanhToan.svelte'
  import TongQuan from './TongQuan.svelte'
  const muc = $derived(duong.phan[1] ?? 'tong-quan')
  let hoi = $state(false)
  const MUC = [['tong-quan', 'Tổng quan'], ['hang', 'Danh sách hàng'], ['import', 'Nhập Excel'], ['qr', 'Mã QR']] as const
</script>
<div class="flex h-full flex-col">
  <header class="flex shrink-0 items-center bg-white pt-1 pl-3"><h1 class="flex-1 text-xl font-bold">Quản lý</h1><button class="nut text-base text-mo" onclick={() => (hoi = true)} aria-label="Đăng xuất"><span class="max-w-28 truncate">{phien.nguoi?.name}</span><LogOut size={20} class="shrink-0" /></button></header>
  <div class="flex shrink-0 overflow-x-auto border-b border-vien bg-white [scrollbar-width:none]">{#each MUC as [id, ten] (id)}<button onclick={() => thay('quan-ly/' + id)} aria-pressed={muc === id} class="mt">{ten}</button>{/each}</div>
  <div class="cuon flex-1"><div class="mx-auto max-w-6xl p-3">
    {#if muc === 'hang'}<DanhSachHang />
    {:else if muc === 'import'}{#await import('./ImportExcel.svelte') then m}<m.default />{:catch}<p class="p-6 text-center">Cần có mạng để mở trang này.</p>{/await}
    {:else if muc === 'qr'}<ThanhToan />
    {:else}<TongQuan />{/if}
  </div></div>
</div>
{#if hoi}<HopThoai tieuDe="Đăng xuất?" onDong={() => (hoi = false)}><p class="mb-3">Lần sau phải gõ lại tên và mật khẩu.</p><button class="nut-loi w-full" onclick={() => { dangXuat(); thay('ban') }}>Đăng xuất</button></HopThoai>{/if}
