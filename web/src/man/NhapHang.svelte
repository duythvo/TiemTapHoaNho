<script lang="ts">
  import Minus from '@lucide/svelte/icons/minus'
  import Plus from '@lucide/svelte/icons/plus'
  import ChanRoi from '../chung/ChanRoi.svelte'
  import ChonAnh from '../chung/ChonAnh.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import HoiLai from '../chung/HoiLai.svelte'
  import OHan from '../chung/OHan.svelte'
  import { chuLoi, goi, taoKhoa } from '../lib/api'
  import { lui } from '../lib/duong.svelte'
  import { chonHan, hienNgay } from '../lib/han'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { nghiHan, nghiSo } from '../lib/kiem_tra'
  import { taiAnh } from '../lib/luu_hang'
  import { mang } from '../lib/mang.svelte'
  import { docSo, hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { sp, quet = false }: { sp: SanPham; quet?: boolean } = $props()
  let chu = $state('1'), han = $state(''), hanSai = $state(false), tep = $state<Blob | null>(null), conCu = $state<boolean | null>(null)
  let gui = $state(false), daNhap = $state(false)
  // svelte-ignore state_referenced_locally
  const hanCu = sp.han_dung // giữ hạn lúc mở màn, vì lưu xong sp đổi theo
  const khoa = taoKhoa()
  const sl = $derived(docSo(chu)), canHoi = $derived(!!hanCu && !!han && han !== hanCu && !daNhap)
  const doi = (n: number) => (chu = hienSo(Math.max(1, (sl ?? 0) + n)).replaceAll('.', ''))
  let nghi = $state<string[]>([])
  async function luu(chac = false) {
    if (!sl || sl <= 0) return toast.loi('Gõ số lượng nhập')
    if (hanSai) return
    if (canHoi && conCu === null) return toast.loi('Chọn hàng cũ còn hay hết')
    if (!chac && !daNhap) { nghi = [...nghiSo(sl, sp.don_vi), ...nghiHan(han)]; if (nghi.length) return }
    gui = true
    let buoc = 'Chưa nhập được'
    try {
      if (!daNhap) {
        const k = await goi<{ ton: number; han_dung: string }>('nhap', { khoa, san_pham: sp.id, so_luong: sl, han_dung: chonHan(hanCu, han, conCu ?? false) })
        daNhap = true; hang.va({ id: sp.id, ...k })
      }
      if (tep) { buoc = 'Đã nhập hàng, chưa tải được ảnh'; await taiAnh(sp.id, tep); tep = null }
      hang.tai().catch(() => {})
      toast.thanhCong(`Đã nhập ${hienSo(sl)} ${sp.ten}`)
      lui(quet ? 'hang/quet' : 'hang')
    } catch (x) { toast.loi(`${buoc}. ${chuLoi(x)}`) } finally { gui = false }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Nhập hàng" ve="hang" />
  <form onsubmit={(e) => { e.preventDefault(); luu() }} class="flex min-h-0 flex-1 flex-col" novalidate>
    <div class="cuon flex-1"><div class="mx-auto max-w-xl space-y-4 p-3">
      <div class="the p-3"><p class="text-xl font-bold break-words">{sp.ten}</p><p class="so text-2xl font-bold text-chinh">{hienTien(sp.gia_ban)}</p><p class="text-base text-mo">Còn khoảng {hienSo(sp.ton)} {sp.don_vi}{hanCu ? ` · hạn ${hienNgay(hanCu)}` : ''}</p></div>
      <div><label class="nhan" for="sl">Số lượng nhập ({sp.don_vi})</label>
        <div class="flex gap-2"><button type="button" class="nut-phu px-4" disabled={daNhap} onclick={() => doi(-1)} aria-label="Bớt một"><Minus /></button>
          <input id="sl" class="o so text-center text-3xl font-bold" inputmode="decimal" autocomplete="off" disabled={daNhap} onfocus={(e) => e.currentTarget.select()} bind:value={chu} />
          <button type="button" class="nut-phu px-4" disabled={daNhap} onclick={() => doi(1)} aria-label="Thêm một"><Plus /></button></div>
        <div class="mt-2 grid grid-cols-4 gap-2">{#each [6, 12, 24, 30] as n (n)}<button type="button" class="nut-phu px-1" disabled={daNhap} onclick={() => (chu = String(n))}>{n}</button>{/each}</div></div>
      <fieldset disabled={daNhap}><OHan bind:giaTri={han} bind:sai={hanSai} nhan="Hạn dùng của lô mới (không bắt buộc)" /></fieldset>
      {#if canHoi}
        <div class="rounded-xl bg-canh-bao-nen p-3 text-canh-bao"><p class="mb-2 font-semibold">Hàng cũ (hạn {hienNgay(hanCu)}) còn trên kệ không?</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="nut border {conCu === true ? 'border-chinh bg-chinh text-white' : 'border-vien bg-white text-chu'}" aria-pressed={conCu === true} onclick={() => (conCu = true)}>Còn</button>
            <button type="button" class="nut border {conCu === false ? 'border-chinh bg-chinh text-white' : 'border-vien bg-white text-chu'}" aria-pressed={conCu === false} onclick={() => (conCu = false)}>Hết rồi</button></div>
          {#if conCu !== null}<p class="mt-2 text-base">Sẽ nhắc theo hạn {hienNgay(chonHan(hanCu, han, conCu))}</p>{/if}</div>
      {/if}
      <div class="the p-3"><p class="nhan">{sp.hinh ? 'Ảnh' : 'Chưa có ảnh, chụp thêm nếu tiện'}</p><ChonAnh {sp} bind:tep /></div>
    </div></div>
    <footer class="shrink-0 border-t border-vien bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><button class="nut-chinh mx-auto flex w-full max-w-xl text-lg" disabled={gui || !mang.coMang}>{gui ? 'Đang lưu…' : daNhap ? 'Tải lại ảnh' : 'Nhập hàng'}</button></footer>
  </form>
</div>
<ChanRoi doi={!gui && (!!tep || (!daNhap && (chu !== '1' || !!han || hanSai)))} />
{#if nghi.length}<HoiLai ds={nghi} onSua={() => (nghi = [])} onDung={() => { nghi = []; luu(true) }} />{/if}
