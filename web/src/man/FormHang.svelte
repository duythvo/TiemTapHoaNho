<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import CirclePlus from '@lucide/svelte/icons/circle-plus'
  import ClipboardCheck from '@lucide/svelte/icons/clipboard-check'
  import Copy from '@lucide/svelte/icons/copy'
  import History from '@lucide/svelte/icons/history'
  import PackagePlus from '@lucide/svelte/icons/package-plus'
  import ScanBarcode from '@lucide/svelte/icons/scan-barcode'
  import Pencil from '@lucide/svelte/icons/pencil'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import ChanRoi from '../chung/ChanRoi.svelte'
  import ChonAnh from '../chung/ChonAnh.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import HoiLai from '../chung/HoiLai.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KhungQuet from '../chung/KhungQuet.svelte'
  import OHan from '../chung/OHan.svelte'
  import { chuLoi, goi, taoKhoa } from '../lib/api'
  import { chuanHoa } from '../lib/barcode'
  import { chuHan, conMay, hienNgay } from '../lib/han'
  import { di, lui } from '../lib/duong.svelte'
  import { gio } from '../lib/gio.svelte'
  import { anh, hang } from '../lib/hang.svelte'
  import { gonTen, timNhom, type SanPham } from '../lib/loc'
  import { loiGia, nghiGia, nghiHan, nghiMa, nghiSo, nghiTen } from '../lib/kiem_tra'
  import { luuHang, taiAnh } from '../lib/luu_hang'
  import { mang } from '../lib/mang.svelte'
  import { docSo, docTien, hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  // sp: hàng có sẵn, mở ra chỉ xem, bấm Sửa mới sửa được. mau: thêm hàng mới, điền sẵn theo món này.
  // ban: đang quét bán gặp mã lạ, lưu xong thì cho món vào đơn luôn.
  let { sp, mau, ma = '', quet = false, ban = false }: { sp?: SanPham; mau?: SanPham; ma?: string; quet?: boolean; ban?: boolean } = $props()
  const goc = $props.id() // hai trang sản phẩm có thể chồng nhau, ô nhập không được trùng id
  const so = (n: number | undefined) => (n ? hienSo(n).replaceAll('.', '') : '')
  const doc = (g?: SanPham, laSua = false) => ({ ten: g?.ten ?? '', barcode: laSua ? g!.barcode : ma, gia_ban: so(g?.gia_ban), gia_nhap: so(g?.gia_nhap), don_vi: g?.don_vi ?? '', nhom: g?.nhom ?? '', vi_tri: g?.vi_tri ?? '', muc: so(g?.muc_sap_het), so_luong: '', han: laSua ? g!.han_dung : '', dang_ban: laSua ? g!.dang_ban : true })
  // svelte-ignore state_referenced_locally
  let dau = $state(doc(sp ?? mau, !!sp))
  // svelte-ignore state_referenced_locally
  let f = $state({ ...dau }), hanSai = $state(false), tep = $state<Blob | null>(null), xoaAnh = $state(false)
  let gui = $state(false), loi = $state<Record<string, string>>({}), hoiXoa = $state(false), quetMa = $state(false), nhomMoi = $state(false)
  // Lưu theo từng bước; bước nào xong rồi thì bấm lại không làm lần nữa
  // svelte-ignore state_referenced_locally
  let daLuu = $state(sp?.id ?? ''), daNhap = $state(false), vaoDon = $state(false), dangDo = $state('')
  const khoa = taoKhoa()
  // svelte-ignore state_referenced_locally
  let sua = $state(!sp), chan: ChanRoi
  /** Bỏ hết phần đang gõ, về lại trang xem. */
  function veXem() { dau = doc(sp, true); f = { ...dau }; tep = null; xoaAnh = false; hanSai = false; nhomMoi = false; loi = {}; dangDo = ''; sua = false }
  // Vừa nhập kho, hoặc máy khác vừa sửa: ô nào chưa đụng tới thì lấy số mới
  $effect(() => {
    if (!sp) return
    const m = doc(sp, true)
    untrack(() => { for (const k of Object.keys(m) as (keyof typeof m)[]) { if (f[k] === dau[k]) (f as Record<string, unknown>)[k] = m[k]; (dau as Record<string, unknown>)[k] = m[k] } })
  })
  let nghi = $state<string[]>([])
  const khac = (k: keyof typeof dau) => f[k] !== dau[k]
  const coDoi = $derived((Object.keys(dau) as (keyof typeof dau)[]).some(khac) || !!tep || xoaAnh || hanSai)
  const giaBan = $derived(docTien(f.gia_ban)), giaVon = $derived(docTien(f.gia_nhap))
  const DON_VI = $derived([...new Set([...hang.donVi, 'gói', 'chai', 'lon', 'hộp', 'cái', 'ký'])].slice(0, 12))
  // svelte-ignore state_referenced_locally
  if (mau?.hinh && !sp) fetch(anh(mau, false)).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b && !tep) tep = b }).catch(() => {})
  let nhomTruoc = '' // bấm nhầm Nhóm mới thì bấm lại là về nhóm cũ

  async function luu(chac = false) {
    const nhapGia = f.gia_nhap ? docTien(f.gia_nhap) : 0, muc = f.muc ? docSo(f.muc) : 0, sl = f.so_luong ? docSo(f.so_luong) : 0
    const doiGia = !sp || khac('gia_ban') || khac('gia_nhap')
    loi = {
      ...(doiGia ? loiGia(giaBan, nhapGia) : {}),
      ...(f.ten.trim() ? {} : { ten: 'Cần có tên hàng' }), ...(giaBan ? {} : { gia_ban: 'Gõ giá bán, ví dụ 15000' }), ...(nhomMoi && !f.nhom.trim() ? { nhom: 'Gõ tên nhóm mới, hoặc chọn nhóm có sẵn ở trên' } : {}), ...(f.don_vi.trim() ? {} : { don_vi: 'Ví dụ: gói, chai, ký' }),
      ...(nhapGia == null ? { gia_nhap: 'Giá nhập chưa đúng' } : {}), ...(muc == null || muc < 0 ? { muc: 'Số chưa đúng' } : {}), ...(sl == null || sl < 0 ? { so_luong: 'Số lượng chưa đúng' } : {})
    }
    if (Object.keys(loi).length || hanSai) { setTimeout(() => document.querySelector('[data-loi]')?.scrollIntoView({ block: 'center' })); return }
    const barcode = chuanHoa(f.barcode)
    const trung = barcode && hang.theoBarcode(barcode)
    if (trung && trung.id !== daLuu) { toast.loi(`Mã này đã có ở: ${trung.ten}`); return }
    if (!chac) {
      nghi = [...(doiGia ? nghiGia(giaBan!, nhapGia ?? 0) : []), ...(khac('barcode') ? nghiMa(barcode) : []), ...(khac('ten') || !sp ? nghiTen(f.ten, hang.ds, daLuu) : []), ...(khac('han') ? nghiHan(f.han) : []), ...nghiSo(sl ?? 0, f.don_vi)]
      if (nghi.length) return
    }
    gui = true
    let buoc = 'Chưa lưu được hàng'
    try {
      const het = { ten: f.ten.trim(), barcode, gia_ban: giaBan, gia_nhap: nhapGia, don_vi: f.don_vi.trim(), nhom: timNhom(f.nhom, hang.nhom) ?? gonTen(f.nhom), vi_tri: f.vi_tri.trim(), muc: muc, han: f.han, dang_ban: f.dang_ban }
      // Sửa thì chỉ gửi ô đã đổi, không đè lên thứ máy khác vừa sửa
      const { muc: m, han: h, ...con } = Object.fromEntries(Object.entries(het).filter(([k]) => !sp || khac(k as keyof typeof dau))) as Record<string, unknown>
      const r = await luuHang(daLuu || undefined, { ...con, ...(m !== undefined ? { muc_sap_het: m } : {}), ...(h !== undefined ? { han_dung: h } : {}), ...(xoaAnh && !tep ? { hinh: null } : {}) })
      daLuu = r.id
      if (ban && !vaoDon) vaoDon = gio.them(r) // khách đang chờ: vào đơn ngay, ảnh hay số lượng nhập có lỗi thì thử lại sau
      if (sl && !daNhap) {
        buoc = 'Đã lưu hàng, chưa nhập được số lượng'
        const k = await goi<{ ton: number; han_dung: string }>('nhap', { khoa, san_pham: r.id, so_luong: sl })
        hang.va({ id: r.id, ...k }); daNhap = true
      }
      if (tep) { buoc = 'Đã lưu hàng, chưa tải được ảnh'; await taiAnh(r.id, tep); tep = null }
      hang.tai().catch(() => {})
      if (ban && !vaoDon) toast.loi(`Đã lưu ${r.ten} nhưng chưa vào đơn: đơn trước chưa rõ đã lưu chưa, mở đơn bấm Gửi lại`)
      else toast.thanhCong(sp ? 'Đã lưu thay đổi' : ban ? `Đã thêm ${r.ten} vào đơn` : sl ? `Đã nhập ${hienSo(sl)} ${r.ten}` : `Đã thêm ${r.ten}`)
      if (sp) veXem()
      else lui(ban ? 'ban/quet' : quet ? 'hang/quet' : 'hang')
    } catch (x) { dangDo = `${buoc}. ${chuLoi(x)}`; toast.loi(dangDo) } finally { gui = false }
  }
  async function xoa() {
    gui = true
    const ten = sp!.ten
    try { await luuHang(sp!.id, { da_xoa: true, dang_ban: false, barcode: '' }); toast.thanhCong(`Đã xoá ${ten}`); lui('hang') } catch (x) { toast.loi(chuLoi(x)) } finally { gui = false; hoiXoa = false }
  }
  function onMa(m: string) {
    quetMa = false
    const t = hang.theoBarcode(m)
    if (t && t.id !== sp?.id) toast.loi(`Mã này đã có ở: ${t.ten}`); else f.barcode = m
  }
</script>
{#snippet o(id: 'ten' | 'barcode' | 'gia_ban' | 'gia_nhap' | 'don_vi' | 'nhom' | 'vi_tri' | 'muc' | 'so_luong', nhan: string, them: Record<string, unknown> = {}, can = false)}
  <div data-loi={loi[id] ? '' : undefined}><label class="nhan {can ? "after:text-loi after:content-['_*']" : ''}" for="{goc}-{id}">{nhan}</label>
    <input id="{goc}-{id}" class="o {loi[id] ? 'border-loi' : ''}" autocomplete="off" aria-invalid={!!loi[id]} aria-required={can} bind:value={f[id]} {...them} />
    {#if loi[id]}<p class="mt-1 text-base text-loi">{loi[id]}</p>{/if}</div>
{/snippet}
{#snippet khoi(ten: string, trong: Snippet)}
  <section class="bg-white"><h2 class="border-b border-vien px-3 py-2.5 text-lg font-semibold">{ten}</h2><div class="space-y-3 p-3">{@render trong()}</div></section>
{/snippet}
<div class="relative flex h-full flex-col">
  <DauTrang tieuDe={sp ? (sua ? 'Sửa sản phẩm' : 'Chi tiết sản phẩm') : 'Thêm hàng mới'} ve="hang">
    {#if sp && !sua}
      <button class="nut-tron" onclick={() => di(`hang/lich-su/${sp.id}`)} aria-label="Lịch sử kho"><History size={22} /></button>
      <button class="nut-tron" disabled={!mang.coMang} onclick={() => di(`hang/moi?tu=${sp.id}`)} aria-label="Tạo món giống món này"><Copy size={22} /></button>
      <button class="nut-tron" disabled={gui || !mang.coMang} onclick={() => (hoiXoa = true)} aria-label="Xoá hàng này"><Trash2 size={22} /></button>
    {/if}
  </DauTrang>
  {#snippet tonKho()}
    <div class="flex justify-between gap-3"><span class="text-mo">Còn khoảng</span><b class="so">{hienSo(sp!.ton)} {sp!.don_vi}</b></div>
    <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-phu" disabled={!mang.coMang} onclick={() => di(`hang/nhap/${sp!.id}`)}><PackagePlus size={20} class="shrink-0 text-chinh" />Nhập thêm</button><button type="button" class="nut-phu" disabled={!mang.coMang} onclick={() => di(`hang/kiem/${sp!.id}`)}><ClipboardCheck size={20} class="shrink-0 text-chinh" />Kiểm kho</button></div>
  {/snippet}
  {#snippet dong(ten: string, gt: string, mau = '')}
    <div class="flex justify-between gap-4"><span class="shrink-0 text-mo">{ten}</span><span class="so text-right break-words {gt ? `font-medium ${mau}` : 'text-mo'}">{gt || 'Chưa ghi'}</span></div>
  {/snippet}
  {#if sp && !sua}
    <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-2 pb-4">
      <div class="flex items-center gap-3 bg-white p-3">{#if sp.hinh}<ChonAnh {sp} chiXem />{:else}<Hinh {sp} co="size-24" />{/if}
        <div class="flex-1"><p class="text-xl font-bold break-words">{sp.ten}</p><p class="so text-xl font-bold break-words text-chinh">{hienTien(sp.gia_ban)}{#if sp.don_vi}<span class="text-base font-normal text-mo">{' / ' + sp.don_vi}</span>{/if}</p>
          <span class="mt-1 inline-block rounded-full px-2.5 py-0.5 text-sm font-medium {sp.dang_ban ? 'bg-chinh-nhat text-chinh-dam' : 'bg-canh-bao-nen text-canh-bao'}">{sp.dang_ban ? 'Đang bán' : 'Ngừng bán'}</span></div></div>
      {#snippet xemKho()}{@render tonKho()}
        {@render dong('Hạn dùng', sp!.han_dung && `${hienNgay(sp!.han_dung)} · ${chuHan(conMay(sp!.han_dung))}`, sp!.han_dung && conMay(sp!.han_dung) < 0 ? 'text-loi' : sp!.han_dung && conMay(sp!.han_dung) <= 30 ? 'text-canh-bao' : '')}
        {@render dong('Báo sắp hết khi còn', sp!.muc_sap_het ? `${hienSo(sp!.muc_sap_het)} ${sp!.don_vi}` : 'Không báo')}{/snippet}{@render khoi('Kho và hạn dùng', xemKho)}
      {#snippet xemGia()}{@render dong('Giá bán', hienTien(sp!.gia_ban))}{@render dong('Giá nhập', sp!.gia_nhap ? hienTien(sp!.gia_nhap) : '')}
        {#if sp!.gia_nhap}{@render dong('Lãi', sp!.gia_ban > sp!.gia_nhap ? `${hienTien(sp!.gia_ban - sp!.gia_nhap)} mỗi ${sp!.don_vi || 'món'}` : 'Bán không lãi', sp!.gia_ban > sp!.gia_nhap ? '' : 'text-loi')}{/if}{/snippet}{@render khoi('Giá', xemGia)}
      {#snippet xemMa()}{@render dong('Mã vạch', sp!.barcode)}{@render dong('Nhóm hàng', sp!.nhom)}{@render dong('Để ở đâu', sp!.vi_tri)}{/snippet}{@render khoi('Mã và nhóm', xemMa)}
    </div></div>
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><button type="button" class="nut-chinh mx-auto flex w-full max-w-xl text-lg" disabled={!mang.coMang} onclick={() => { veXem(); sua = true }}><Pencil size={20} />Sửa sản phẩm</button></footer>
  {:else}
  <form onsubmit={(e) => { e.preventDefault(); luu() }} class="flex min-h-0 flex-1 flex-col" novalidate>
    <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-2 pb-4">
      {#if ma && !sp}<p class="m-3 rounded-xl bg-chinh-nhat p-3 text-chinh-dam">Mã <b class="break-all">{ma}</b> {ban ? 'chưa có. Lưu xong món này vào đơn luôn.' : 'chưa có, thêm mới nhé.'}</p>{/if}
      {#if mau && !sp}<p class="m-3 rounded-xl bg-chinh-nhat p-3 text-chinh-dam">Đã điền theo <b>{mau.ten}</b>. Sửa tên, giá rồi quét mã của món mới.</p>{/if}
      <div class="bg-white p-3"><ChonAnh {sp} bind:tep bind:xoa={xoaAnh} /></div>
      {#snippet coBan()}
        {@render o('ten', 'Tên hàng', {}, true)}
        {@render o('don_vi', 'Đơn vị', { placeholder: 'gói, chai, ký' }, true)}
        <div class="flex flex-wrap gap-2">{#each DON_VI as d (d)}<button type="button" class="chip" aria-pressed={f.don_vi === d} onclick={() => (f.don_vi = d)}>{d}</button>{/each}</div>
      {/snippet}{@render khoi('Thông tin cơ bản', coBan)}
      {#snippet gia()}
        <div class="grid grid-cols-2 gap-3">
          <div>{@render o('gia_ban', 'Giá bán', { inputmode: 'numeric' }, true)}{#if giaBan}<p class="so mt-1 font-semibold text-chinh">{hienTien(giaBan)}</p>{/if}</div>
          <div>{@render o('gia_nhap', 'Giá nhập', { inputmode: 'numeric' })}{#if giaVon}<p class="so mt-1 text-mo">{hienTien(giaVon)}</p>{/if}</div>
        </div>
        {#if giaBan && giaVon}<p class={giaBan <= giaVon ? 'font-semibold text-loi' : 'text-mo'}>{giaBan <= giaVon ? 'Giá bán phải cao hơn giá nhập' : `Lãi ${hienTien(giaBan - giaVon)} mỗi ${f.don_vi || 'món'}`}</p>{/if}
      {/snippet}{@render khoi('Giá', gia)}
      {#snippet maNhom()}
        <div class="flex items-end gap-2"><div class="flex-1">{@render o('barcode', 'Mã vạch', { inputmode: 'numeric', onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') e.preventDefault() } })}</div><button type="button" class="nut-phu px-3" onclick={() => (quetMa = true)} aria-label="Quét mã cho món này"><ScanBarcode /></button></div>
        <div><p class="nhan">Nhóm hàng</p><div class="flex flex-wrap gap-2">
          {#each [...new Set([...hang.nhom, ...(f.nhom && !nhomMoi ? [f.nhom] : [])])] as n (n)}<button type="button" class="chip max-w-full truncate" aria-pressed={f.nhom === n} onclick={() => { f.nhom = f.nhom === n ? '' : n; nhomMoi = false }}>{n}</button>{/each}
          <button type="button" class="chip inline-flex items-center gap-1 {nhomMoi ? '' : 'text-chinh!'}" aria-pressed={nhomMoi} onclick={() => { if (nhomMoi) f.nhom = nhomTruoc; else { nhomTruoc = f.nhom; f.nhom = '' }; nhomMoi = !nhomMoi }}><CirclePlus size={16} />Nhóm mới</button></div></div>
        {#if nhomMoi}{@render o('nhom', 'Tên nhóm mới', { maxlength: 60 })}{/if}
        {@render o('vi_tri', 'Để ở đâu', { placeholder: 'VD: kệ 2' })}
      {/snippet}{@render khoi('Mã và nhóm', maNhom)}
      {#snippet kho()}
        {#if sp}{@render tonKho()}{:else}{@render o('so_luong', 'Số lượng nhập', { inputmode: 'decimal', disabled: daNhap })}{/if}
        <OHan bind:giaTri={f.han} bind:sai={hanSai} />
        {@render o('muc', 'Báo sắp hết khi còn', { inputmode: 'decimal', placeholder: 'Để trống thì không báo' })}
        {#if sp}<div class="flex flex-wrap items-center justify-between gap-2"><span>Tình trạng</span><div class="grid grid-cols-2 overflow-hidden rounded-full border border-vien">
          {#each [[true, 'Đang bán'], [false, 'Ngừng bán']] as const as [v, ten] (ten)}<button type="button" class="min-h-10 px-4 font-medium {f.dang_ban === v ? (v ? 'bg-chinh-nhat text-chinh-dam' : 'bg-canh-bao-nen text-canh-bao') : ''}" aria-pressed={f.dang_ban === v} onclick={() => (f.dang_ban = v)}>{ten}</button>{/each}</div></div>{/if}
      {/snippet}{@render khoi('Kho và hạn dùng', kho)}
      {#if dangDo && !gui}<p class="m-3 rounded-xl bg-loi-nen p-3 text-loi" role="alert">{dangDo}. Bấm nút dưới để thử lại.</p>{/if}
    </div></div>
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><div class="mx-auto grid max-w-xl gap-2 {sp ? 'grid-cols-2' : ''}">{#if sp}<button type="button" class="nut-phu" disabled={gui} onclick={() => chan.hoi(veXem)}>Không sửa nữa</button>{/if}<button class="nut-chinh text-lg" disabled={gui || !mang.coMang || (!!sp && !coDoi)}>{gui ? 'Đang lưu…' : dangDo ? 'Thử lại' : sp ? 'Lưu thay đổi' : ban ? 'Lưu và thêm vào đơn' : 'Lưu'}</button></div></footer>
  </form>
  {/if}
  {#if quetMa}<div class="absolute inset-0 z-20 flex flex-col bg-white"><header class="flex shrink-0 items-center gap-1 px-1 py-1"><button class="nut-tron" onclick={() => (quetMa = false)} aria-label="Đóng máy quét"><ArrowLeft /></button><p class="text-xl font-bold">Quét mã cho món này</p></header><div class="min-h-0 flex-1"><KhungQuet {onMa} /></div></div>{/if}
</div>
{#if hoiXoa && sp}<HopThoai tieuDe="Xoá {sp.ten}?" onDong={() => (hoiXoa = false)}><p class="mb-3">Món này mất khỏi mọi máy và không lấy lại được trong app. Đơn cũ vẫn còn. Nếu chỉ tạm hết hàng thì chọn Ngừng bán.</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiXoa = false)}>Không</button><button class="nut-loi" disabled={gui} onclick={xoa}>Xoá</button></div></HopThoai>{/if}
<ChanRoi bind:this={chan!} doi={sua && coDoi && !gui} />
{#if nghi.length}<HoiLai ds={nghi} onSua={() => (nghi = [])} onDung={() => { nghi = []; luu(true) }} />{/if}
