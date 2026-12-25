<script lang="ts">
  // Các màn hình mở chồng lên tab, theo đường dẫn.
  import type { Trang } from '../lib/duong.svelte'
  import { hang } from '../lib/hang.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import ChiTietHoaDon from './ChiTietHoaDon.svelte'
  import DonNhap from './DonNhap.svelte'
  import FormHang from './FormHang.svelte'
  import HanDung from './HanDung.svelte'
  import LichSuKho from './LichSuKho.svelte'
  import KiemKho from './KiemKho.svelte'
  import NhapHang from './NhapHang.svelte'
  import Quet from './Quet.svelte'
  import XacNhan from './XacNhan.svelte'
  let { trang, hien }: { trang: Trang; hien: boolean } = $props()
  const [goc, viec, id] = $derived(trang.phan)
  const sp = $derived(id ? hang.theoId.get(id) : undefined)
</script>
{#if viec.startsWith('quet')}<Quet kieu={goc === 'ban' ? 'ban' : viec === 'quet' ? 'nhap' : 'kiem'} />
{:else if goc === 'ban' && viec === 'xac-nhan'}<XacNhan />
{:else if goc === 'ban' && viec === 'nhap'}<DonNhap />
{:else if goc === 'quan-ly' && (viec === 'nhom-moi' || (viec === 'nhom' && id))}{#await import('./quan_ly/SuaNhom.svelte') then m}<m.default cu={viec === 'nhom' ? id : ''} />{:catch}<DauTrang tieuDe="Nhóm hàng" ve="quan-ly/nhom" /><p class="p-6 text-center">Cần có mạng để mở trang này.</p>{/await}
{:else if goc === 'quan-ly'}{#await import('./quan_ly/QuanLy.svelte') then m}<m.default muc={viec} {hien} />{:catch}<DauTrang tieuDe="Quản lý" ve="quan-ly" /><p class="p-6 text-center">Cần có mạng để mở trang này.</p>{/await}
{:else if goc === 'hoa-don'}<ChiTietHoaDon id={viec} />
{:else if viec === 'han'}<HanDung />
{:else if viec === 'moi'}<FormHang mau={hang.theoId.get(trang.hoi.get('tu') ?? '')} ma={trang.hoi.get('ma') ?? ''} quet={trang.hoi.has('quet')} ban={trang.hoi.has('ban')} />
{:else if sp && (viec === 'ct' || viec === 'sua')}<FormHang {sp} />
{:else if sp && viec === 'nhap'}<NhapHang {sp} quet={trang.hoi.has('quet')} />
{:else if sp && viec === 'kiem'}<KiemKho {sp} quet={trang.hoi.has('quet')} />
{:else if sp && viec === 'lich-su'}<LichSuKho {sp} />
{:else}<DauTrang tieuDe="Không tìm thấy" ve="hang" /><p class="p-6 text-center text-mo">Hàng này không có trong máy. Bấm quay lại rồi tải lại danh sách.</p>{/if}
