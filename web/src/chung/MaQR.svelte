<script lang="ts">
  import { renderSVG } from 'uqr'
  import HopThoai from './HopThoai.svelte'
  import { di } from '../lib/duong.svelte'
  import { NGAN_HANG } from '../lib/ngan_hang'
  import { anhQR, qr } from '../lib/qr.svelte'
  import { hienTien } from '../lib/tien'
  import { noiDungQR, sachNoiDung } from '../lib/vietqr'
  const c = $derived(qr.cd), m = $derived(qr.mo!)
  const tuDong = $derived(!!c?.bin && !!c.so_tk), coAnh = $derived(!!c?.qr)
  let xemAnh = $state(false)
  const hienAnh = $derived(coAnh && (xemAnh || !tuDong))
  const svg = $derived(tuDong ? renderSVG(noiDungQR({ bin: c!.bin, soTk: c!.so_tk, tien: m.tien, noiDung: m.noiDung }), { ecc: 'M', border: 2 }) : '')
</script>
<HopThoai tieuDe="Quét để chuyển khoản" onDong={() => (qr.mo = null)}>
  {#if !tuDong && !coAnh}
    <p class="mb-3 text-mo">Chưa có tài khoản nhận tiền. Thêm số tài khoản hoặc ảnh mã QR của tiệm một lần, sau đó bấm là hiện.</p>
    <button class="nut-chinh w-full" onclick={() => { qr.mo = null; di('quan-ly/qr') }}>Thêm mã QR</button>
  {:else}
    <div class="text-center">
      {#if m.tien}<p class="so text-3xl font-extrabold text-chinh">{hienTien(m.tien)}</p>{/if}
      {#if hienAnh}
        <img src={anhQR(c!)} alt="Mã QR của tiệm" class="mx-auto my-2 max-h-[55dvh] w-full object-contain" />
        {#if m.tien}<p class="text-canh-bao">Ảnh này không kèm số tiền, khách tự gõ {hienTien(m.tien)}</p>{/if}
      {:else}
        <div class="mx-auto my-2 w-full max-w-72 [&>svg]:size-full" role="img" aria-label="Mã VietQR">{@html svg}</div>
        <p class="font-bold break-words">{c!.ten_tk}</p>
        <p class="so text-mo">{NGAN_HANG.find((n) => n[0] === c!.bin)?.[1]} · {c!.so_tk}</p>
        {#if m.noiDung}<p class="text-mo">Nội dung: <b class="text-chu">{sachNoiDung(m.noiDung)}</b></p>{/if}
      {/if}
      <p class="mt-2 text-sm text-mo">Xem tin báo ngân hàng để chắc chắn tiền đã vào.</p>
    </div>
    {#if tuDong && coAnh}<button class="nut-phu mt-3 w-full" onclick={() => (xemAnh = !xemAnh)}>{hienAnh ? 'Dùng mã có sẵn số tiền' : 'Dùng ảnh QR của tiệm'}</button>{/if}
    <button class="nut-chinh mt-2 w-full" onclick={() => (qr.mo = null)}>Xong</button>
  {/if}
</HopThoai>
