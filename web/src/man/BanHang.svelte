<script lang="ts">
  import { untrack } from 'svelte'
  import Minus from '@lucide/svelte/icons/minus'
  import NotepadText from '@lucide/svelte/icons/notepad-text'
  import Plus from '@lucide/svelte/icons/plus'
  import ScanBarcode from '@lucide/svelte/icons/scan-barcode'
  import Settings2 from '@lucide/svelte/icons/settings-2'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import Hinh from '../chung/Hinh.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OTim from '../chung/OTim.svelte'
  import Skeleton from '../chung/Skeleton.svelte'
  import { chuLoi, laLoiMang, mo, pb } from '../lib/api'
  import { di } from '../lib/duong.svelte'
  import { gio, type Dong } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { ngheMayQuet } from '../lib/may_quet'
  import { docSo, docTien, hienSo, hienTien, thanhTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { hien }: { hien: boolean } = $props()

  let chu = $state(''), sua = $state<{ id: string; o: 'gia' | 'so_luong'; chu: string } | null>(null)
  let hoiNhap = $state(false), tenGoi = $state(''), hoiXoa = $state(false), soNhap = $state(0)
  const kq = $derived(chu.trim() ? hang.tim(chu).slice(0, 40) : [])
  const cuoi = $derived(gio.t.dong.find((d) => d.san_pham === gio.cuoi))
  const giaTriSua = $derived(sua ? (sua.o === 'gia' ? docTien(sua.chu) : docSo(sua.chu)) : null)

  async function demNhap() {
    try { soNhap = (await pb.collection('don_nhap').getList(1, 1, { fields: 'id', ...mo })).totalItems } catch { /* giữ số cũ */ }
  }
  $effect(() => {
    if (!hien) return
    untrack(demNhap)
    const lai = () => { if (!document.hidden) demNhap() }
    document.addEventListener('visibilitychange', lai)
    const bo = ngheMayQuet((ma) => {
      const sp = hang.theoBarcode(ma)
      if (!sp) toast.loi('Không có hàng mang mã ' + ma)
      else if (!sp.dang_ban) toast.loi(`${sp.ten} đang ẩn, vào Hàng hoá để bán lại`)
      else chon(sp)
    })
    return () => { bo(); document.removeEventListener('visibilitychange', lai) }
  })
  function chon(sp: SanPham) {
    if (!gio.t.dong.length) hang.tai().catch(() => {}) // bắt đầu đơn mới: lấy giá mới nhất
    if (!gio.them(sp)) toast.loi('Đơn trước chưa rõ đã lưu chưa, bấm Gửi lại trước đã')
    chu = ''
  }
  async function ban() {
    try {
      const r = await gio.ban()
      if (r.khac) toast.loi(`Đơn ${r.ma} đã lưu từ trước với ${hienTien(r.tong_tien)}. Xem lại trong Hoá đơn`)
      else toast.thanhCong(`Đã lưu đơn ${r.ma} · ${hienTien(r.tong_tien)}`)
      demNhap()
    } catch (e) { if (!laLoiMang(e)) toast.loi(chuLoi(e)) }
  }
  async function moKhoa() {
    try {
      const ma = await gio.moKhoa()
      if (ma) toast.thanhCong(`Đơn này đã lưu rồi: ${ma}`)
      else toast.tin('Đơn chưa lưu, sửa được rồi')
    } catch (e) { toast.loi(laLoiMang(e) ? 'Vẫn chưa có mạng' : chuLoi(e)) }
  }
  async function luuNhap() {
    try { await gio.luuNhap(tenGoi); hoiNhap = false; tenGoi = ''; toast.thanhCong('Đã lưu nháp, máy nào cũng mở được'); demNhap() } catch (e) { toast.loi(chuLoi(e)) }
  }
  function xongSua(e: SubmitEvent) {
    e.preventDefault()
    if (!sua || giaTriSua == null || (sua.o === 'so_luong' && giaTriSua <= 0)) return
    gio.sua(sua.id, sua.o === 'gia' ? { gia: giaTriSua, gia_cu: undefined } : { so_luong: giaTriSua })
    sua = null
  }
  const thieu = (d: Dong) => { const t = hang.theoId.get(d.san_pham)?.ton ?? 0; return d.so_luong > t ? t : null }
</script>

<div class="flex h-full flex-col">
  <header class="shrink-0 space-y-2 border-b border-vien bg-white p-2">
    <div class="flex gap-2">
      <OTim bind:giaTri={chu} />
      <button class="nut-chinh px-3" onclick={() => di('ban/quet')} aria-label="Quét mã vạch"><ScanBarcode size={28} /></button>
    </div>
    <div class="flex gap-2">
      <button class="nut-phu flex-1 text-base" onclick={() => di('ban/nhap')}><NotepadText size={20} class="shrink-0" />Đơn nháp{soNhap ? ` (${soNhap})` : ''}</button>
      <button class="nut-phu text-base" onclick={() => di('quan-ly')}><Settings2 size={20} class="shrink-0" />Quản lý</button>
    </div>
  </header>

  {#if chu.trim()}
    <div class="cuon flex-1 space-y-2 p-2">
      {#if !hang.sanSang}<Skeleton />
      {:else}
        {#each kq as sp (sp.id)}
          <button class="the flex w-full items-center gap-3 p-2 text-left" onclick={() => chon(sp)}>
            <Hinh {sp} />
            <span class="flex-1"><span class="line-clamp-2 font-semibold break-words">{sp.ten}</span><span class="block text-base text-mo">Còn khoảng {hienSo(sp.ton)} {sp.don_vi}</span></span>
            <span class="so shrink-0 text-xl font-bold text-chinh">{hienTien(sp.gia_ban)}</span>
          </button>
        {:else}<p class="p-6 text-center text-mo">Không có hàng nào tên "{chu}"</p>{/each}
      {/if}
    </div>
  {:else if !gio.t.dong.length}
    <KeoTaiLai class="flex-1" onTaiLai={() => Promise.all([hang.tai(true), demNhap()]).then(() => toast.thanhCong('Đã cập nhật giá')).catch((e) => toast.loi(chuLoi(e)))}>
      <div class="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <button class="flex size-32 items-center justify-center rounded-full bg-chinh text-white active:scale-95" onclick={() => di('ban/quet')} aria-label="Quét mã để bán"><ScanBarcode size={68} /></button>
        <p class="text-lg text-mo">Quét mã hoặc gõ tên hàng để xem giá</p>
      </div>
    </KeoTaiLai>
  {:else}
    <div class="cuon flex-1 space-y-2 p-2">
      {#if gio.t.nhap}<p class="px-1 text-base text-mo">Đơn nháp: <b>{gio.t.nhap.ten_goi || 'không tên'}</b></p>{/if}
      {#if cuoi && !gio.t.cho}
        <div class="rounded-2xl bg-chinh-nhat p-3 text-center" aria-live="polite">
          <p class="line-clamp-2 text-xl font-semibold break-words">{cuoi.ten}</p>
          <p class="so text-[2.6rem] leading-tight font-extrabold text-chinh-dam">{hienTien(cuoi.gia)}</p>
        </div>
      {/if}
      {#each gio.t.dong as d (d.san_pham)}
        {const con = $derived(thieu(d))}
        <div class="the p-3">
          <div class="flex items-start gap-2">
            <p class="line-clamp-2 flex-1 font-semibold break-words">{d.ten}</p>
            <button class="nut-tron -mt-2 -mr-2 text-mo" disabled={gio.khoaSua} onclick={() => gio.sua(d.san_pham, { so_luong: 0 })} aria-label="Bỏ {d.ten}"><Trash2 size={20} /></button>
          </div>
          <div class="flex flex-wrap items-center gap-x-2 gap-y-2">
            <button class="so min-h-12 rounded-xl border border-dashed border-chinh px-2 text-lg font-bold text-chinh" disabled={gio.khoaSua} onclick={() => (sua = { id: d.san_pham, o: 'gia', chu: String(d.gia) })} aria-label="Sửa giá {d.ten}">{hienTien(d.gia)}</button>
            <div class="flex items-center">
              <button class="nut-tron bg-stone-100" disabled={gio.khoaSua || d.so_luong <= 1} onclick={() => gio.sua(d.san_pham, { so_luong: d.so_luong - 1 })} aria-label="Bớt một"><Minus /></button>
              <button class="so min-h-12 min-w-12 px-1 text-xl font-bold" disabled={gio.khoaSua} onclick={() => (sua = { id: d.san_pham, o: 'so_luong', chu: hienSo(d.so_luong).replace('.', '') })} aria-label="Sửa số lượng {d.ten}">{hienSo(d.so_luong)}</button>
              <button class="nut-tron bg-stone-100" disabled={gio.khoaSua} onclick={() => gio.sua(d.san_pham, { so_luong: d.so_luong + 1 })} aria-label="Thêm một"><Plus /></button>
            </div>
            <p class="so ml-auto text-lg font-bold">{hienTien(thanhTien(d.gia, d.so_luong))}</p>
          </div>
          {#if con !== null}<p class="mt-1 text-base text-canh-bao">Trong máy ghi còn khoảng {hienSo(con)}</p>{/if}
          {#if d.gia_cu !== undefined}
            <div class="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-canh-bao-nen p-2 text-base text-canh-bao">
              <span class="flex-1 basis-40">Giá bây giờ là {hienTien(d.gia_cu)}</span>
              <button class="nut-phu" onclick={() => gio.sua(d.san_pham, { gia: d.gia_cu, gia_cu: undefined })}>Lấy giá mới</button>
              <button class="nut-phu" onclick={() => gio.sua(d.san_pham, { gia_cu: undefined })}>Giữ giá cũ</button>
            </div>
          {/if}
        </div>
      {/each}
      {#if !gio.khoaSua}<button class="nut w-full text-loi" onclick={() => (hoiXoa = true)}>Xoá hết đơn này</button>{/if}
    </div>
  {/if}

  {#if gio.t.dong.length && !chu.trim()}
    <footer class="shrink-0 border-t border-vien bg-white p-2">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 px-1"><span class="text-mo">{gio.t.dong.length} món</span><span class="so text-3xl font-extrabold">{hienTien(gio.tong)}</span></div>
      {#if gio.t.cho && !gio.dangGui}
        <p class="mb-2 rounded-xl bg-canh-bao-nen p-2 text-base text-canh-bao" role="alert">Mạng chập chờn, chưa rõ đơn đã lưu chưa. Bấm Gửi lại, không bị tính hai lần.</p>
        <div class="flex gap-2"><button class="nut-phu" onclick={moKhoa}>Sửa đơn</button><button class="nut-chinh flex-1 text-lg" onclick={ban}>Gửi lại</button></div>
      {:else}
        <div class="flex gap-2">
          <button class="nut-phu" disabled={gio.dangGui || !mang.coMang} onclick={() => { tenGoi = gio.t.nhap?.ten_goi ?? ''; hoiNhap = true }}>Lưu nháp</button>
          <button class="nut-chinh flex-1 text-lg" disabled={gio.dangGui || !mang.coMang} onclick={ban}>{gio.dangGui ? 'Đang lưu…' : 'Tạo hoá đơn'}</button>
        </div>
      {/if}
    </footer>
  {/if}
</div>

{#if sua}
  <HopThoai tieuDe={sua.o === 'gia' ? 'Sửa giá cho đơn này' : 'Số lượng'} onDong={() => (sua = null)}>
    <form onsubmit={xongSua} class="space-y-3">
      <!-- svelte-ignore a11y_autofocus -->
      <input class="o so text-center text-3xl font-bold" inputmode={sua.o === 'gia' ? 'numeric' : 'decimal'} autofocus onfocus={(e) => e.currentTarget.select()} bind:value={sua.chu} aria-label={sua.o === 'gia' ? 'Giá' : 'Số lượng'} />
      <p class="text-center text-mo">{giaTriSua == null ? 'Chưa đúng số' : sua.o === 'gia' ? hienTien(giaTriSua) : 'Hàng cân ký gõ được số lẻ, ví dụ 1,5'}</p>
      <button class="nut-chinh w-full" disabled={giaTriSua == null || (sua.o === 'so_luong' && giaTriSua <= 0)}>Xong</button>
    </form>
  </HopThoai>
{/if}
{#if hoiNhap}
  <HopThoai tieuDe="Lưu nháp" onDong={() => (hoiNhap = false)}>
    <form onsubmit={(e) => { e.preventDefault(); luuNhap() }} class="space-y-3">
      <div><label class="nhan" for="tg">Tên gọi cho dễ nhớ (không bắt buộc)</label><input id="tg" class="o" maxlength="100" placeholder="VD: Cô Ba" bind:value={tenGoi} /></div>
      <button class="nut-chinh w-full" disabled={gio.dangGui}>{gio.dangGui ? 'Đang lưu…' : 'Lưu nháp'}</button>
    </form>
  </HopThoai>
{/if}
{#if hoiXoa}
  <HopThoai tieuDe="Xoá hết đơn đang bán?" onDong={() => (hoiXoa = false)}>
    <p class="mb-3">{gio.t.nhap ? 'Đơn nháp trên máy chủ vẫn còn.' : `${gio.t.dong.length} món sẽ bị bỏ ra.`}</p>
    <button class="nut-loi w-full" onclick={() => { gio.lamMoi(); hoiXoa = false }}>Xoá hết</button>
  </HopThoai>
{/if}
