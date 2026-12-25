<script lang="ts">
  // Các màn hình mở chồng lên tab, theo đường dẫn.
  import { duong } from '../lib/duong.svelte'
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
  const [goc, viec, id] = $derived(duong.phan)
  const sp = $derived(id ? hang.theoId.get(id) : undefined)
</script>
<!-- Đổi kiểu quét không tắt mở lại camera -->
{#key viec.startsWith('quet') ? 'quet' : duong.phan.join('/') + duong.hoi.get('ma') + duong.hoi.get('tu')}
  {#if viec.startsWith('quet')}<Quet kieu={goc === 'ban' ? 'ban' : viec === 'quet' ? 'nhap' : 'kiem'} />
  {:else if goc === 'ban' && viec === 'xac-nhan'}<XacNhan />
  {:else if goc === 'ban' && viec === 'nhap'}<DonNhap />
  {:else if goc === 'hoa-don'}<ChiTietHoaDon id={viec} />
  {:else if viec === 'han'}<HanDung />
  {:else if viec === 'moi'}<FormHang mau={hang.theoId.get(duong.hoi.get('tu') ?? '')} ma={duong.hoi.get('ma') ?? ''} quet={duong.hoi.has('quet')} />
  {:else if sp && (viec === 'ct' || viec === 'sua')}<FormHang {sp} />
  {:else if sp && viec === 'nhap'}<NhapHang {sp} quet={duong.hoi.has('quet')} />
  {:else if sp && viec === 'kiem'}<KiemKho {sp} quet={duong.hoi.has('quet')} />
  {:else if sp && viec === 'lich-su'}<LichSuKho {sp} />
  {:else}<DauTrang tieuDe="Không tìm thấy" ve="hang" /><p class="p-6 text-center text-mo">Hàng này không có trong máy. Bấm quay lại rồi tải lại danh sách.</p>{/if}
{/key}
