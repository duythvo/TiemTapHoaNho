<script lang="ts">
  import ChonAnh from '../chung/ChonAnh.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import OHan from '../chung/OHan.svelte'
  import { chuLoi, goi, taoKhoa } from '../lib/api'
  import { chuanHoa } from '../lib/barcode'
  import { lui } from '../lib/duong.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { luuHang, taiAnh } from '../lib/luu_hang'
  import { mang } from '../lib/mang.svelte'
  import { docSo, docTien, hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { sp, ma = '', quet = false }: { sp?: SanPham; ma?: string; quet?: boolean } = $props()
  const so = (n: number | undefined) => (n ? hienSo(n).replaceAll('.', '') : '')
  // svelte-ignore state_referenced_locally
  let f = $state({ ten: sp?.ten ?? '', barcode: sp?.barcode ?? ma, gia_ban: so(sp?.gia_ban), gia_nhap: so(sp?.gia_nhap), don_vi: sp?.don_vi ?? '', nhom: sp?.nhom ?? '', vi_tri: sp?.vi_tri ?? '', muc: so(sp?.muc_sap_het), so_luong: '' })
  // svelte-ignore state_referenced_locally
  let han = $state(sp?.han_dung ?? ''), hanSai = $state(false), tep = $state<Blob | null>(null)
  let gui = $state(false), loi = $state<Record<string, string>>({}), hoiAn = $state(false)
  // Lưu theo từng bước; bước nào xong rồi thì bấm lại không làm lần nữa
  // svelte-ignore state_referenced_locally
  let daLuu = $state(sp?.id ?? ''), daNhap = $state(false), dangDo = $state('')
  const khoa = taoKhoa()

  async function luu(e: SubmitEvent) {
    e.preventDefault()
    const gia = docTien(f.gia_ban), nhapGia = f.gia_nhap ? docTien(f.gia_nhap) : 0, muc = f.muc ? docSo(f.muc) : 0, sl = f.so_luong ? docSo(f.so_luong) : 0
    loi = {
      ...(f.ten.trim() ? {} : { ten: 'Cần có tên hàng' }), ...(gia ? {} : { gia_ban: 'Gõ giá bán, ví dụ 15000' }), ...(f.don_vi.trim() ? {} : { don_vi: 'Ví dụ: gói, chai, ký' }),
      ...(nhapGia == null ? { gia_nhap: 'Giá nhập chưa đúng' } : {}), ...(muc == null || muc < 0 ? { muc: 'Số chưa đúng' } : {}), ...(sl == null || sl < 0 ? { so_luong: 'Số lượng chưa đúng' } : {})
    }
    if (Object.keys(loi).length || hanSai) { document.querySelector('[data-loi]')?.scrollIntoView({ block: 'center' }); return }
    const barcode = chuanHoa(f.barcode)
    const trung = barcode && hang.theoBarcode(barcode)
    if (trung && trung.id !== daLuu) { toast.loi(`Mã này đã có ở: ${trung.ten}`); return }
    gui = true
    let buoc = 'Chưa lưu được hàng'
    try {
      const r = await luuHang(daLuu || undefined, { ten: f.ten.trim(), barcode, gia_ban: gia, gia_nhap: nhapGia, don_vi: f.don_vi.trim(), nhom: f.nhom.trim(), vi_tri: f.vi_tri.trim(), muc_sap_het: muc, han_dung: han })
      daLuu = r.id
      if (sl && !daNhap) {
        buoc = 'Đã lưu hàng, chưa nhập được số lượng'
        const k = await goi<{ ton: number; han_dung: string }>('nhap', { khoa, san_pham: r.id, so_luong: sl })
        hang.va({ id: r.id, ...k }); daNhap = true
      }
      if (tep) { buoc = 'Đã lưu hàng, chưa tải được ảnh'; await taiAnh(r.id, tep); tep = null }
      hang.tai().catch(() => {})
      toast.thanhCong(sp ? 'Đã lưu thay đổi' : sl ? `Đã nhập ${hienSo(sl)} ${r.ten}` : `Đã thêm ${r.ten}`)
      lui(quet ? 'hang/quet' : 'hang')
    } catch (x) { dangDo = `${buoc}. ${chuLoi(x)}`; toast.loi(dangDo) } finally { gui = false }
  }
  async function anHien() {
    gui = true
    try { await luuHang(sp!.id, { dang_ban: !sp!.dang_ban }); toast.thanhCong(sp!.dang_ban ? 'Đã bán lại' : 'Đã ẩn'); hoiAn = false } catch (x) { toast.loi(chuLoi(x)) } finally { gui = false }
  }
</script>
{#snippet o(id: 'ten' | 'barcode' | 'gia_ban' | 'gia_nhap' | 'don_vi' | 'nhom' | 'vi_tri' | 'muc' | 'so_luong', nhan: string, them: object = {})}
  <div data-loi={loi[id] ? '' : undefined}><label class="nhan" for="f-{id}">{nhan}</label>
    <input id="f-{id}" class="o {loi[id] ? 'border-loi' : ''}" autocomplete="off" aria-invalid={!!loi[id]} bind:value={f[id]} {...them} />
    {#if loi[id]}<p class="mt-1 text-base text-loi">{loi[id]}</p>{/if}</div>
{/snippet}
<div class="flex h-full flex-col">
  <DauTrang tieuDe={sp ? 'Sửa hàng' : 'Thêm hàng mới'} ve="hang" />
  <form onsubmit={luu} class="flex min-h-0 flex-1 flex-col" novalidate>
    <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-4 p-3">
      {#if ma && !sp}<p class="rounded-xl bg-chinh-nhat p-3 text-chinh-dam">Mã <b class="break-all">{ma}</b> chưa có, thêm mới nhé.</p>{/if}
      <ChonAnh {sp} bind:tep />
      {@render o('ten', 'Tên hàng')}
      <div class="grid grid-cols-2 gap-3">
        <div>{@render o('gia_ban', 'Giá bán', { inputmode: 'numeric' })}{#if docTien(f.gia_ban)}<p class="so mt-1 font-semibold text-chinh">{hienTien(docTien(f.gia_ban)!)}</p>{/if}</div>
        {@render o('don_vi', 'Đơn vị', { list: 'dv', placeholder: 'gói, chai, ký' })}
      </div>
      <datalist id="dv">{#each hang.donVi as d (d)}<option value={d}></option>{/each}</datalist>
      <datalist id="nh">{#each hang.nhom as d (d)}<option value={d}></option>{/each}</datalist>
      {#if !sp}{@render o('so_luong', 'Số lượng nhập', { inputmode: 'decimal', disabled: daNhap })}{/if}
      <OHan bind:giaTri={han} bind:sai={hanSai} />
      <details class="the p-3" open={!!sp}><summary class="min-h-10 cursor-pointer pt-1 font-semibold">Thêm chi tiết</summary>
        <div class="mt-3 space-y-4">
          {@render o('barcode', 'Mã vạch', { inputmode: 'numeric' })}
          {@render o('gia_nhap', 'Giá nhập', { inputmode: 'numeric' })}
          {@render o('nhom', 'Nhóm hàng', { list: 'nh' })}
          {@render o('vi_tri', 'Để ở đâu', { placeholder: 'VD: kệ 2' })}
          {@render o('muc', 'Báo sắp hết khi còn', { inputmode: 'decimal' })}
        </div></details>
      {#if dangDo && !gui}<p class="rounded-xl bg-loi-nen p-3 text-loi" role="alert">{dangDo}. Bấm nút dưới để thử lại.</p>{/if}
      {#if sp}<button type="button" class="nut-loi w-full" onclick={() => (sp.dang_ban ? (hoiAn = true) : anHien())} disabled={gui || !mang.coMang}>{sp.dang_ban ? 'Ẩn hàng này, không bán nữa' : 'Bán lại hàng này'}</button>{/if}
    </div></div>
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><button class="nut-chinh mx-auto flex w-full max-w-xl text-lg" disabled={gui || !mang.coMang}>{gui ? 'Đang lưu…' : dangDo ? 'Thử lại' : 'Lưu'}</button></footer>
  </form>
</div>
{#if hoiAn}<HopThoai tieuDe="Ẩn hàng này?" onDong={() => (hoiAn = false)}><p class="mb-3">Không hiện khi bán nữa. Hoá đơn cũ vẫn còn, muốn bán lại lúc nào cũng được.</p><button class="nut-loi w-full" disabled={gui} onclick={anHien}>Ẩn hàng</button></HopThoai>{/if}
