<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out'
  import DauTrang from '../../chung/DauTrang.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import { dangXuat } from '../../lib/api'
  import { duong, thay } from '../../lib/duong.svelte'
  import { phien } from '../../lib/mang.svelte'
  import DanhSachHang from './DanhSachHang.svelte'
  import TongQuan from './TongQuan.svelte'
  const muc = $derived(duong.phan[1] ?? 'tong-quan')
  let hoi = $state(false)
  const MUC = [['tong-quan', 'Tổng quan'], ['hang', 'Danh sách hàng'], ['import', 'Nhập Excel']] as const
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Quản lý" ve="ban"><button class="nut text-base text-mo" onclick={() => (hoi = true)} aria-label="Đăng xuất"><span class="max-w-28 truncate">{phien.nguoi?.name}</span><LogOut size={20} class="shrink-0" /></button></DauTrang>
  <div class="flex shrink-0 gap-2 overflow-x-auto border-b border-vien bg-white p-2 [scrollbar-width:none]">{#each MUC as [id, ten] (id)}<button onclick={() => thay('quan-ly/' + id)} aria-pressed={muc === id} class="min-h-11 shrink-0 rounded-full border px-4 text-base font-medium {muc === id ? 'border-chinh bg-chinh text-white' : 'border-vien'}">{ten}</button>{/each}</div>
  <div class="cuon flex-1"><div class="mx-auto max-w-6xl p-3">
    {#if muc === 'hang'}<DanhSachHang />
    {:else if muc === 'import'}{#await import('./ImportExcel.svelte') then m}<m.default />{:catch}<p class="p-6 text-center">Cần có mạng để mở trang này.</p>{/await}
    {:else}<TongQuan />{/if}
  </div></div>
</div>
{#if hoi}<HopThoai tieuDe="Đăng xuất?" onDong={() => (hoi = false)}><p class="mb-3">Lần sau phải gõ lại tên và mật khẩu.</p><button class="nut-loi w-full" onclick={() => { dangXuat(); thay('ban') }}>Đăng xuất</button></HopThoai>{/if}
