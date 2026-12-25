<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import Pencil from '@lucide/svelte/icons/pencil'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import ChanRoi from '../../chung/ChanRoi.svelte'
  import CuonThem from '../../chung/CuonThem.svelte'
  import DauTrang from '../../chung/DauTrang.svelte'
  import Hinh from '../../chung/Hinh.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import OTim from '../../chung/OTim.svelte'
  import { chuLoi, goi } from '../../lib/api'
  import { lui } from '../../lib/duong.svelte'
  import { hang } from '../../lib/hang.svelte'
  import { gonTen, timHang, timNhom, type SanPham } from '../../lib/loc'
  import { hienTien } from '../../lib/tien'
  import { mang } from '../../lib/mang.svelte'
  import { toast } from '../../lib/toast'
  // cu: tên nhóm đang xem, bấm Sửa mới sửa được; trống là thêm nhóm mới
  let { cu = '' }: { cu?: string } = $props()
  // svelte-ignore state_referenced_locally
  let ten = $state(cu), chu = $state(''), so = $state(40), doiMon = $state<Record<string, boolean>>({}), loi = $state(''), gui = $state(false), xong = $state(false), hoiXoa = $state(false), hoiGop = $state('')
  // svelte-ignore state_referenced_locally
  let sua = $state(!cu), chan: ChanRoi
  function veXem() { ten = cu; doiMon = {}; chu = ''; loi = ''; sua = false }
  const trong = (x: SanPham) => !!cu && x.nhom === cu
  const chon = (x: SanPham) => doiMon[x.id] ?? trong(x)
  const them = $derived(hang.ds.filter((x) => chon(x) && !trong(x))), bot = $derived(hang.ds.filter((x) => !chon(x) && trong(x)))
  const soCu = $derived(hang.ds.filter(trong).length), soMon = $derived(soCu + them.length - bot.length)
  const tenMoi = $derived(gonTen(ten)), coDoi = $derived(tenMoi !== cu || !!them.length || !!bot.length)
  // Món trong nhóm lên đầu, rồi món chưa có nhóm. Bấm chọn không làm dòng nhảy chỗ.
  const bac = (x: SanPham) => (trong(x) ? 0 : x.nhom ? 2 : 1)
  const kq = $derived(timHang(hang.ds, chu).toSorted((a, b) => bac(a) - bac(b) || (chu.trim() ? 0 : a.ten.localeCompare(b.ten, 'vi'))))
  $effect(() => { void chu; so = 40 })
  async function ghi(moi: string, tb: string) {
    gui = true
    try {
      const r = await goi<{ ds: { id: string; nhom: string }[] }>('nhom', { cu, moi, them: moi ? them.map((x) => x.id) : [], bot: moi ? bot.map((x) => x.id) : [] })
      xong = true; hang.va(...r.ds); hang.tai().catch(() => {}); toast.thanhCong(tb); lui('quan-ly/nhom')
    } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false; hoiXoa = false }
  }
  function luu(chac = false) {
    loi = ''
    const trung = timNhom(tenMoi, hang.nhom.filter((n) => n !== cu))
    if (!tenMoi) return (loi = 'Cần có tên nhóm')
    if (trung && !cu) return (loi = `Đã có nhóm "${trung}", mở nhóm đó để thêm món`)
    if (!soMon) return toast.loi(cu ? 'Nhóm phải còn ít nhất một món. Muốn bỏ nhóm thì bấm nút xoá ở trên' : 'Chọn ít nhất một món cho nhóm này')
    if (trung && !chac) return (hoiGop = trung)
    ghi(trung ?? tenMoi, cu ? 'Đã lưu nhóm' : `Đã thêm nhóm ${tenMoi}`)
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe={cu ? (sua ? 'Sửa nhóm hàng' : 'Nhóm hàng') : 'Thêm nhóm hàng'} ve="quan-ly/nhom">{#if cu && soCu && !sua}<button class="nut-tron" disabled={gui || !mang.coMang} onclick={() => (hoiXoa = true)} aria-label="Xoá nhóm này"><Trash2 size={22} /></button>{/if}</DauTrang>
  {#if cu && !soCu && !gui && !xong}<p class="p-6 text-center text-mo">Nhóm này không còn, có thể máy khác vừa đổi tên hoặc xoá.</p>
  {:else if !sua}
    <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-3 p-3">
      <div><p class="text-mo">Tên nhóm</p><p class="text-xl font-bold break-words">{cu}</p></div>
      <h2 class="text-lg font-semibold">{soCu} món trong nhóm</h2>
      <div class="the divide-y divide-vien overflow-hidden">{#each kq.filter(trong).slice(0, so) as x (x.id)}<div class="flex items-center gap-3 p-2"><Hinh sp={x} co="size-10" /><span class="flex-1"><span class="line-clamp-2 leading-snug break-words">{x.ten}</span>{#if !x.dang_ban}<span class="block text-sm text-mo">Ngừng bán</span>{/if}</span><span class="so shrink-0 font-semibold">{hienTien(x.gia_ban)}</span></div>{/each}</div>
      <CuonThem conNua={so < soCu} taiThem={() => (so += 40)} />
    </div></div>
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><button type="button" class="nut-chinh mx-auto flex w-full max-w-xl text-lg" disabled={gui || !mang.coMang} onclick={() => (sua = true)}><Pencil size={20} />Sửa nhóm</button></footer>
  {:else}
    <form class="flex min-h-0 flex-1 flex-col" novalidate onsubmit={(e) => { e.preventDefault(); luu() }}>
      <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-3 p-3">
        <div><label class="nhan" for="ten-nhom">Tên nhóm</label><input id="ten-nhom" class="o {loi ? 'border-loi' : ''}" maxlength="60" autocomplete="off" placeholder="VD: Nước ngọt" aria-invalid={!!loi} bind:value={ten} />{#if loi}<p class="mt-1 text-loi">{loi}</p>{/if}</div>
        <div class="flex items-baseline justify-between gap-3"><h2 class="text-lg font-semibold">Món trong nhóm</h2><span class="so shrink-0 text-mo">Đã chọn {soMon}</span></div>
        <OTim bind:giaTri={chu} />
        <div class="the divide-y divide-vien overflow-hidden">
          {#each kq.slice(0, so) as x (x.id)}{const co = $derived(chon(x))}
            <button type="button" class="flex w-full items-center gap-3 p-2 text-left" role="checkbox" aria-checked={co} aria-label={x.ten} onclick={() => (doiMon[x.id] = !co)}><span class="flex size-6 shrink-0 items-center justify-center rounded-md border {co ? 'border-chinh bg-chinh text-white' : 'border-stone-400 bg-white'}">{#if co}<Check size={16} />{/if}</span><Hinh sp={x} co="size-10" />
              <span class="flex-1"><span class="line-clamp-2 leading-snug break-words">{x.ten}</span>{#if x.nhom && !trong(x)}<span class="block text-sm break-words {co ? 'text-canh-bao' : 'text-mo'}">{co ? 'Chuyển từ' : 'Đang ở'} nhóm {x.nhom}</span>{/if}{#if !x.dang_ban}<span class="block text-sm text-mo">Ngừng bán</span>{/if}</span></button>
          {:else}<p class="p-6 text-center text-mo">Không có hàng nào khớp</p>{/each}</div>
        <CuonThem conNua={so < kq.length} taiThem={() => (so += 40)} />
      </div></div>
      <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><div class="mx-auto grid max-w-xl gap-2 {cu ? 'grid-cols-2' : ''}">{#if cu}<button type="button" class="nut-phu" disabled={gui} onclick={() => chan.hoi(veXem)}>Không sửa nữa</button>{/if}<button class="nut-chinh text-lg" disabled={gui || !mang.coMang || !coDoi}>{gui ? 'Đang lưu…' : cu ? 'Lưu thay đổi' : 'Thêm nhóm'}</button></div></footer>
    </form>
  {/if}
</div>
<ChanRoi bind:this={chan!} doi={sua && coDoi && !gui && !xong} />
{#if hoiXoa}<HopThoai tieuDe="Xoá nhóm {cu}?" onDong={() => (hoiXoa = false)}><p class="mb-3">{soCu} món trong nhóm vẫn còn, chỉ là không thuộc nhóm nào nữa.</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiXoa = false)}>Không</button><button class="nut-loi" disabled={gui} onclick={() => ghi('', `Đã xoá nhóm ${cu}`)}>Xoá nhóm</button></div></HopThoai>{/if}
{#if hoiGop}<HopThoai tieuDe="Đã có nhóm {hoiGop}" onDong={() => (hoiGop = '')}><p class="mb-3">Gộp {soMon} món này vào nhóm đó? Gộp rồi không tách lại tự động được.</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiGop = '')}>Không</button><button class="nut-chinh" onclick={() => { hoiGop = ''; luu(true) }}>Gộp lại</button></div></HopThoai>{/if}
