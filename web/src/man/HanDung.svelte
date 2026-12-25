<script lang="ts">
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KeoTaiLai from '../chung/KeoTaiLai.svelte'
  import OHan from '../chung/OHan.svelte'
  import { chuLoi, goi, taoKhoa } from '../lib/api'
  import { chiaHan, chuHan, hienNgay } from '../lib/han'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { docSo } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { nhung = false }: { nhung?: boolean } = $props()
  const nhom = $derived(chiaHan(hang.dangBan))
  let xl = $state<{ sp: SanPham; cach: 'bo_hang' | 'tra_hang'; khoa: string } | null>(null)
  let chu = $state(''), han = $state(''), hanSai = $state(false), conHang = $state(false), gui = $state(false)
  const sl = $derived(chu.trim() ? docSo(chu) : 0)
  const mo = (sp: SanPham, cach: 'bo_hang' | 'tra_hang') => { chu = ''; han = ''; hanSai = false; conHang = false; xl = { sp, cach, khoa: taoKhoa() } }
  async function luu(e: SubmitEvent) {
    e.preventDefault()
    if (!xl || sl == null || sl < 0 || hanSai) return
    gui = true
    try {
      const { sp, cach, khoa } = xl
      const k = await goi<{ ton: number; han_dung: string }>('xu-ly-han', { khoa, san_pham: sp.id, cach, so_luong: sl, han_moi: conHang ? han : '' })
      hang.va({ id: sp.id, ...k }); hang.tai().catch(() => {})
      toast.thanhCong(`${cach === 'bo_hang' ? 'Đã bỏ' : 'Đã trả lại'} ${sp.ten}`)
      xl = null
    } catch (x) { toast.loi(chuLoi(x)) } finally { gui = false }
  }
</script>
<div class="flex h-full flex-col">
  {#if !nhung}<DauTrang tieuDe="Hạn dùng" ve="hang" />{/if}
  <KeoTaiLai class="flex-1 p-2" onTaiLai={() => hang.tai(true).catch((e) => toast.loi(chuLoi(e)))}>
    <div class="mx-auto max-w-2xl">
      {#each nhom as n (n.ten)}
        <h2 class="mt-3 mb-2 px-1 text-xl font-bold {n.ten === 'Quá hạn' ? 'text-loi' : ''}">{n.ten} ({n.ds.length})</h2>
        <div class="space-y-2">
          {#each n.ds as sp (sp.id)}
            <div class="the p-3"><div class="flex gap-3"><Hinh {sp} />
              <div class="flex-1"><p class="line-clamp-2 font-semibold break-words">{sp.ten}</p>
                <p class="font-bold {sp.con < 0 ? 'text-loi' : sp.con <= 30 ? 'text-canh-bao' : 'text-mo'}">{chuHan(sp.con)}</p>
                <p class="text-base text-mo">Hạn {hienNgay(sp.han_dung)}{sp.vi_tri ? ` · ${sp.vi_tri}` : ''}</p></div></div>
              <div class="mt-2 grid grid-cols-2 gap-2"><button class="nut-loi" disabled={!mang.coMang} onclick={() => mo(sp, 'bo_hang')}>Đã bỏ</button><button class="nut-phu" disabled={!mang.coMang} onclick={() => mo(sp, 'tra_hang')}>Đã trả lại</button></div></div>
          {/each}
        </div>
      {:else}<p class="p-8 text-center text-mo">Không có hàng nào hết hạn trong 60 ngày tới.</p>{/each}
    </div>
  </KeoTaiLai>
</div>
{#if xl}
  <HopThoai tieuDe={xl.cach === 'bo_hang' ? 'Đã bỏ hàng' : 'Đã trả lại hàng'} giu={!!chu || conHang} onDong={() => (xl = null)}>
    <form onsubmit={luu} class="space-y-4"><p class="font-semibold break-words">{xl.sp.ten}</p>
      <div><label class="nhan" for="xsl">Bao nhiêu {xl.sp.don_vi}? (không nhớ thì để trống)</label><input id="xsl" class="o so text-center text-2xl font-bold" inputmode="decimal" autocomplete="off" bind:value={chu} />{#if sl == null || sl < 0}<p class="mt-1 text-base text-loi">Số chưa đúng</p>{/if}</div>
      <div><p class="nhan">Trên kệ còn lô khác không?</p><div class="grid grid-cols-2 gap-2">
        <button type="button" class="nut border {!conHang ? 'border-chinh bg-chinh text-white' : 'border-vien'}" aria-pressed={!conHang} onclick={() => { conHang = false; hanSai = false }}>Hết rồi</button>
        <button type="button" class="nut border {conHang ? 'border-chinh bg-chinh text-white' : 'border-vien'}" aria-pressed={conHang} onclick={() => (conHang = true)}>Còn</button></div></div>
      {#if conHang}<OHan bind:giaTri={han} bind:sai={hanSai} nhan="Hạn dùng của lô còn lại" />{#if !han && !hanSai}<p class="text-canh-bao">Để trống hạn thì app không nhắc món này nữa.</p>{/if}{/if}
      <button class="nut-chinh w-full" disabled={gui || sl == null || sl < 0 || hanSai}>{gui ? 'Đang lưu…' : 'Lưu'}</button></form>
  </HopThoai>
{/if}
