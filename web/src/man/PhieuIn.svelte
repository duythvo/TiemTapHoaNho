<script lang="ts">
  import type { RecordModel } from 'pocketbase'
  import { hienGio, hienNgay, ngayVN } from '../lib/han'
  import { hienSo, hienTien } from '../lib/tien'
  let { hd, ct }: { hd: RecordModel; ct: RecordModel[] } = $props()
  // Đặt ngoài #app để lúc in chỉ còn tờ phiếu, đơn dài vẫn qua trang được
  const raNgoai = (n: HTMLElement) => { document.body.append(n); return () => n.remove() }
</script>
<div class="phieu-in" {@attach raNgoai}>
  <h1>HOÁ ĐƠN BÁN HÀNG</h1>
  <p class="giua">{hd.ma} · {hienGio(hd.thoi_gian)} {hienNgay(ngayVN(hd.thoi_gian))}</p>
  {#if hd.trang_thai === 'da_huy'}<p class="giua"><b>ĐÃ HUỶ</b></p>{/if}
  {#if hd.ten_khach}<p>Khách: {hd.ten_khach}</p>{/if}
  <table><tbody>{#each ct as d (d.id)}<tr><td colspan="2">{d.ten}</td></tr><tr class="ke"><td>{hienSo(d.so_luong)} {d.don_vi} × {hienTien(d.gia)}</td><td class="phai">{hienTien(d.thanh_tien)}</td></tr>{/each}
    {#if hd.giam_gia}<tr><td>Giảm giá</td><td class="phai">-{hienTien(hd.giam_gia)}</td></tr>{/if}
    <tr class="tong"><td>Tổng cộng</td><td class="phai">{hienTien(hd.tong_tien)}</td></tr>
    {#if hd.khach_dua}<tr><td>Khách đưa</td><td class="phai">{hienTien(hd.khach_dua)}</td></tr><tr><td>Thối lại</td><td class="phai">{hienTien(hd.khach_dua - hd.tong_tien)}</td></tr>{/if}</tbody></table>
  {#if hd.ghi_chu}<p>Ghi chú: {hd.ghi_chu}</p>{/if}
  <p class="giua">Cảm ơn quý khách!</p>
</div>
