<script lang="ts">
  import Banknote from '@lucide/svelte/icons/banknote'
  import Landmark from '@lucide/svelte/icons/landmark'
  import Plus from '@lucide/svelte/icons/plus'
  import QrCode from '@lucide/svelte/icons/qr-code'
  import X from '@lucide/svelte/icons/x'
  import ChinhSo from '../chung/ChinhSo.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import SuaSo from '../chung/SuaSo.svelte'
  import { chuLoi, laLoiMang } from '../lib/api'
  import { lui } from '../lib/duong.svelte'
  import { gio, type Dong } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import { mang } from '../lib/mang.svelte'
  import { hienQR } from '../lib/qr.svelte'
  import { hienSo, hienTien, menhGia, thanhTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let sua = $state<{ d: Dong; o: 'gia' | 'so_luong' } | null>(null), suaGiam = $state(false), suaDua = $state(false), hoiNhap = $state(false), tenGoi = $state('')
  const t = $derived(gio.t.them), thoi = $derived(t.khach_dua - gio.tong)
  const thieu = (d: Dong) => { const c = hang.theoId.get(d.san_pham)?.ton ?? 0; return d.so_luong > c ? c : null }

  // Bán lỗ để xả hàng là chuyện thường nên chỉ nhắc, không chặn
  const von = (d: Dong) => hang.theoId.get(d.san_pham)?.gia_nhap ?? 0
  const lo = $derived(gio.t.dong.every((d) => von(d)) ? Math.round(gio.t.dong.reduce((s, d) => s + von(d) * d.so_luong, 0)) - gio.tong : 0)

  async function ban() {
    const chuyen = t.thanh_toan === 'chuyen_khoan', tra = !chuyen && t.khach_dua ? thoi : 0
    if (!chuyen && t.khach_dua && thoi < 0 && !gio.t.cho) return toast.loi('Khách đưa chưa đủ tiền')
    try {
      const r = await gio.ban()
      if (r.khac) toast.loi(`Đơn ${r.ma} đã lưu từ trước với ${hienTien(r.tong_tien)}. Xem lại trong Đơn hàng`)
      else toast.thanhCong(`Đã lưu ${r.ma} · ${hienTien(r.tong_tien)}${tra > 0 ? `. Thối ${hienTien(tra)}` : ''}`)
      lui('ban')
      if (chuyen && r.tong_tien) hienQR(r.tong_tien, r.ma)
    } catch (e) { if (!laLoiMang(e)) toast.loi(chuLoi(e)) }
  }
  async function moKhoa() {
    try {
      const ma = await gio.moKhoa()
      if (ma) { toast.thanhCong(`Đơn này đã lưu rồi: ${ma}`); lui('ban') } else toast.tin('Đơn chưa lưu, sửa được rồi')
    } catch (e) { toast.loi(laLoiMang(e) ? 'Vẫn chưa có mạng' : chuLoi(e)) }
  }
  async function luuNhap() {
    try { await gio.luuNhap(tenGoi); hoiNhap = false; toast.thanhCong('Đã lưu nháp, máy nào cũng mở được'); lui('ban') } catch (e) { toast.loi(chuLoi(e)) }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Xác nhận đơn" ve="ban" />
  <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-2 pb-4">
    {#if gio.t.nhap}<p class="px-3 pt-2 text-mo">Đơn nháp: <b>{gio.t.nhap.ten_goi || 'không tên'}</b></p>{/if}
    <div class="bg-white p-3"><button class="nut w-full border border-chinh text-chinh" disabled={gio.khoaSua} onclick={() => lui('ban')}><Plus size={20} />Thêm món</button></div>
    <div class="divide-y divide-vien bg-white">
      {#each gio.t.dong as d (d.san_pham)}
        {const sp = $derived(hang.theoId.get(d.san_pham))}{const con = $derived(thieu(d))}
        <div class="flex gap-3 p-3">
          {#if sp}<Hinh {sp} co="size-13" />{/if}
          <div class="flex-1">
            <div class="flex items-start gap-1"><p class="flex-1 break-words">{d.ten}</p><button class="-mt-2 -mr-2 flex size-10 shrink-0 items-center justify-center text-mo" disabled={gio.khoaSua} onclick={() => gio.sua(d.san_pham, { so_luong: 0 })} aria-label="Bỏ {d.ten}"><X size={18} /></button></div>
            <div class="flex flex-wrap items-center gap-2">
              <button class="so min-h-10 font-semibold text-chinh underline decoration-dotted underline-offset-4" disabled={gio.khoaSua} onclick={() => (sua = { d, o: 'gia' })} aria-label="Sửa giá {d.ten}">{hienTien(d.gia)}</button>
              <ChinhSo so={d.so_luong} ten={d.ten} khoa={gio.khoaSua} class="ml-auto w-32" doi={(n) => gio.sua(d.san_pham, { so_luong: n })} go={() => (sua = { d, o: 'so_luong' })} />
            </div>
            {#if d.so_luong !== 1}<p class="so text-right font-semibold">{hienTien(thanhTien(d.gia, d.so_luong))}</p>{/if}
            {#if von(d) && d.gia < von(d)}<p class="text-sm font-semibold text-loi">Thấp hơn giá nhập {hienTien(von(d))}</p>{/if}
            {#if con !== null}<p class="text-sm text-canh-bao">Trong máy ghi còn khoảng {hienSo(con)}</p>{/if}
            {#if d.gia_cu !== undefined}<div class="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-canh-bao-nen p-2 text-canh-bao"><span class="flex-1 basis-40">Giá bây giờ là {hienTien(d.gia_cu)}</span><button class="nut-phu" onclick={() => gio.sua(d.san_pham, { gia: d.gia_cu, gia_cu: undefined })}>Lấy giá mới</button><button class="nut-phu" onclick={() => gio.sua(d.san_pham, { gia_cu: undefined })}>Giữ giá cũ</button></div>{/if}
          </div>
        </div>
      {:else}<p class="p-8 text-center text-mo">Đơn chưa có món nào</p>{/each}
    </div>
    {#if gio.t.dong.length}
      <fieldset class="contents" disabled={gio.khoaSua}>
        <div class="divide-y divide-vien bg-white px-3">
          <div class="flex justify-between gap-3 py-3"><span>Tiền hàng ({gio.t.dong.length} món)</span><span class="so">{hienTien(gio.tienHang)}</span></div>
          <button class="flex min-h-12 w-full items-center justify-between gap-3 text-left disabled:opacity-60" onclick={() => (suaGiam = true)}><span>Giảm giá</span><span class="so {gio.giam ? 'text-loi' : 'font-semibold text-chinh'}">{gio.giam ? '-' + hienTien(gio.giam) : '+ Thêm'}</span></button>
          <div class="flex flex-wrap items-baseline justify-between gap-x-3 py-3"><span class="text-lg font-semibold">Tổng cộng</span><span class="so text-2xl font-extrabold text-chinh">{hienTien(gio.tong)}</span></div>
          {#if lo > 0}<p class="py-2 font-semibold text-loi">Đơn này đang lỗ khoảng {hienTien(lo)}</p>{/if}
        </div>
        <div class="space-y-3 bg-white p-3">
          <div class="grid grid-cols-2 gap-2">
            {#each [['tien_mat', 'Tiền mặt', Banknote], ['chuyen_khoan', 'Chuyển khoản', Landmark]] as const as [id, ten, Icon] (id)}
              <button class="nut border px-2 {t.thanh_toan === id ? 'border-chinh bg-chinh-nhat text-chinh-dam' : 'border-vien'}" aria-pressed={t.thanh_toan === id} onclick={() => gio.suaThem({ thanh_toan: id })}><Icon size={20} class="shrink-0" />{ten}</button>{/each}
          </div>
          {#if t.thanh_toan === 'tien_mat'}
            <button class="flex min-h-10 w-full items-center justify-between gap-3 text-left disabled:opacity-60" onclick={() => (suaDua = true)}><span>Khách đưa</span><span class="so font-semibold {t.khach_dua ? '' : 'text-chinh'}">{t.khach_dua ? hienTien(t.khach_dua) : '+ Tính tiền thối'}</span></button>
            {#if t.khach_dua}<div class="flex flex-wrap justify-between gap-x-3 {thoi < 0 ? 'text-loi' : ''}"><span>{thoi < 0 ? 'Còn thiếu' : 'Thối lại'}</span><span class="so text-xl font-bold">{hienTien(Math.abs(thoi))}</span></div>{/if}
          {:else}<button class="nut-phu w-full" disabled={!gio.tong} onclick={() => hienQR(gio.tong)}><QrCode size={20} />Xem mã QR trước</button><p class="text-sm text-mo">Bấm Bán nhanh, mã QR đúng số tiền sẽ tự hiện.</p>{/if}
        </div>
        <div class="space-y-2 bg-white p-3">
          <input class="o" placeholder="Tên khách (không bắt buộc)" aria-label="Tên khách" maxlength="100" value={t.ten_khach} oninput={(e) => gio.suaThem({ ten_khach: e.currentTarget.value })} />
          <input class="o" placeholder="Ghi chú đơn" aria-label="Ghi chú đơn" maxlength="500" value={t.ghi_chu} oninput={(e) => gio.suaThem({ ghi_chu: e.currentTarget.value })} />
        </div>
      </fieldset>
    {/if}
  </div></div>
  {#if gio.t.dong.length}
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><div class="mx-auto max-w-xl">
      {#if gio.t.cho && !gio.dangGui}
        <p class="mb-2 rounded-xl bg-canh-bao-nen p-2 text-canh-bao" role="alert">Mạng chập chờn, chưa rõ đơn đã lưu chưa. Bấm Gửi lại, không bị tính hai lần.</p>
        <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={moKhoa}>Sửa đơn</button><button class="nut-chinh" onclick={ban}>Gửi lại</button></div>
      {:else}<div class="grid grid-cols-2 gap-2">
          <button class="nut border border-chinh text-chinh" disabled={gio.dangGui || !mang.coMang} onclick={() => { tenGoi = gio.t.nhap?.ten_goi || t.ten_khach; hoiNhap = true }}>Lưu nháp</button>
          <button class="nut-chinh" disabled={gio.dangGui || !mang.coMang} onclick={ban}>{gio.dangGui ? 'Đang lưu…' : 'Bán nhanh'}</button></div>{/if}
    </div></footer>
  {/if}
</div>
{#if sua}{#if sua.o === 'gia'}<SuaSo tieuDe="Sửa giá cho đơn này" kieu="tien" dau={sua.d.gia} onDong={() => (sua = null)} onXong={(n) => { gio.sua(sua!.d.san_pham, { gia: n, gia_cu: undefined }); sua = null }} />
  {:else}<SuaSo tieuDe="Số lượng" kieu="so" dau={sua.d.so_luong} onDong={() => (sua = null)} onXong={(n) => { gio.sua(sua!.d.san_pham, { so_luong: n }); sua = null }} />{/if}{/if}
{#if suaGiam}<SuaSo tieuDe="Giảm giá" kieu="tien" choKhong toiDa={gio.tienHang} dau={gio.giam} onDong={() => (suaGiam = false)} onXong={(n) => { gio.suaThem({ giam_gia: n }); suaGiam = false }} />{/if}
{#if suaDua}<SuaSo tieuDe="Khách đưa" kieu="tien" choKhong dau={t.khach_dua} goiY={menhGia(gio.tong)} onDong={() => (suaDua = false)} onXong={(n) => { gio.suaThem({ khach_dua: n }); suaDua = false }} />{/if}
{#if hoiNhap}
  <HopThoai tieuDe="Lưu nháp" onDong={() => (hoiNhap = false)}><form onsubmit={(e) => { e.preventDefault(); luuNhap() }} class="space-y-3">
    <div><label class="nhan" for="tg">Tên gọi cho dễ nhớ (không bắt buộc)</label><input id="tg" class="o" maxlength="100" placeholder="VD: Cô Ba" bind:value={tenGoi} /></div>
    <button class="nut-chinh w-full" disabled={gio.dangGui}>{gio.dangGui ? 'Đang lưu…' : 'Lưu nháp'}</button></form></HopThoai>
{/if}
