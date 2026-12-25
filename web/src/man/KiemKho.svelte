<script lang="ts">
  import ChanRoi from '../chung/ChanRoi.svelte'
  import HoiLai from '../chung/HoiLai.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import { chuLoi, goi, taoKhoa } from '../lib/api'
  import { lui } from '../lib/duong.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { nghiSo } from '../lib/kiem_tra'
  import { mang } from '../lib/mang.svelte'
  import { docSo, hienSo } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { sp, quet = false }: { sp: SanPham; quet?: boolean } = $props()
  let chu = $state(''), gui = $state(false)
  const khoa = taoKhoa(), dem = $derived(docSo(chu))
  let nghi = $state<string[]>([])
  async function luu(chac = false) {
    if (dem == null || dem < 0) return
    if (!chac) { nghi = nghiSo(dem, sp.don_vi); if (nghi.length) return }
    gui = true
    try {
      const r = await goi<{ ton: number; lech: number }>('kiem-kho', { khoa, san_pham: sp.id, dem_duoc: dem })
      hang.va({ id: sp.id, ton: r.ton }); hang.tai().catch(() => {})
      toast.thanhCong(r.lech ? `Đã sửa thành ${hienSo(r.ton)} (lệch ${r.lech > 0 ? '+' : ''}${hienSo(r.lech)})` : 'Đếm đúng, không lệch')
      lui(quet ? 'hang/quet-kiem' : 'hang')
    } catch (x) { toast.loi(chuLoi(x)) } finally { gui = false }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Kiểm kho" ve="hang" />
  <form onsubmit={(e) => { e.preventDefault(); luu() }} class="cuon mx-auto w-full max-w-xl flex-1 space-y-4 p-3">
    <div class="the p-3"><p class="text-xl font-bold break-words">{sp.ten}</p><p class="text-mo">Trong máy ghi khoảng {hienSo(sp.ton)} {sp.don_vi}</p></div>
    <div><label class="nhan" for="dem">Đếm được bao nhiêu {sp.don_vi}?</label>
      <!-- svelte-ignore a11y_autofocus -->
      <input id="dem" class="o so text-center text-3xl font-bold" inputmode="decimal" autocomplete="off" autofocus bind:value={chu} /></div>
    <button class="nut-chinh w-full text-lg" disabled={gui || dem == null || dem < 0 || !mang.coMang}>{gui ? 'Đang lưu…' : 'Lưu số đếm'}</button>
  </form>
</div>
<ChanRoi doi={!!chu.trim() && !gui} />
{#if nghi.length}<HoiLai ds={nghi} onSua={() => (nghi = [])} onDung={() => { nghi = []; luu(true) }} />{/if}
