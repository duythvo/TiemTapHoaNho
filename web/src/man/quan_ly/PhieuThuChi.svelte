<script lang="ts">
  import { ClientResponseError, type RecordModel } from 'pocketbase'
  import Pencil from '@lucide/svelte/icons/pencil'
  import HopThoai from '../../chung/HopThoai.svelte'
  import ONgay from '../../chung/ONgay.svelte'
  import { chuLoi, mo, pb, taoKhoa } from '../../lib/api'
  import { hienNgay, homNay } from '../../lib/han'
  import { mang, phien } from '../../lib/mang.svelte'
  import { docTien, hienTien } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  let { loai, cu, onXong, onDong }: { loai: 'thu' | 'chi'; cu?: RecordModel; onXong: () => void; onDong: () => void } = $props()
  const NHOM = { chi: ['Nhập hàng', 'Điện nước', 'Mặt bằng', 'Thuế phí', 'Đồ dùng', 'Khác'], thu: ['Nhà cung cấp trả lại', 'Bán ve chai', 'Khác'] }
  // svelte-ignore state_referenced_locally
  let tien = $state(cu ? String(cu.so_tien) : ''), nhom = $state(cu?.nhom ?? NHOM[loai][0]), ghiChu = $state(cu?.ghi_chu ?? ''), ngay = $state(cu?.ngay ?? homNay()), gui = $state(false), hoiXoa = $state(false)
  // svelte-ignore state_referenced_locally
  let sua = $state(!cu) // khoản đã có thì xem trước, bấm Sửa mới sửa được
  function veXem() { tien = String(cu!.so_tien); nhom = cu!.nhom; ghiChu = cu!.ghi_chu; ngay = cu!.ngay; sua = false }
  const khoa = taoKhoa(), n = $derived(docTien(tien)), chu = $derived(loai === 'thu' ? 'khoản thu' : 'khoản chi')
  // svelte-ignore state_referenced_locally
  const dau = JSON.stringify([cu ? cu.so_tien : null, nhom, ghiChu, ngay]), coDoi = $derived(JSON.stringify([n, nhom, ghiChu, ngay]) !== dau || (!!tien && n === null))
  const bang = pb.collection('thu_chi')
  async function chay(viec: () => Promise<unknown>, xong: string) {
    gui = true
    try { await viec(); toast.thanhCong(xong); onXong() } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false }
  }
  const luu = () => chay(async () => {
    const du = { so_tien: n, nhom, ghi_chu: ghiChu.trim(), ngay }
    if (cu) return bang.update(cu.id, du, mo)
    try { await bang.create({ ...du, loai, khoa, nguoi_tao: phien.nguoi!.id }, mo) } catch (e) {
      // Lần gửi trước đã lưu rồi mà máy không nhận được trả lời
      if (!(e instanceof ClientResponseError && e.response?.data?.khoa)) throw e
      const [r] = (await bang.getList(1, 1, { filter: pb.filter('khoa = {:k}', { k: khoa }), ...mo })).items
      await bang.update(r.id, du, mo)
    }
  }, `Đã lưu ${chu} ${hienTien(n!)}${ngay === homNay() ? '' : ` ngày ${hienNgay(ngay)}`}`)
</script>
<HopThoai tieuDe={!cu ? `Thêm ${chu}` : sua ? `Sửa ${chu}` : loai === 'thu' ? 'Khoản thu' : 'Khoản chi'} giu={coDoi} {onDong}>
  {#if hoiXoa}
    <p class="mb-3">Xoá {chu} {hienTien(cu!.so_tien)} này?</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiXoa = false)}>Không</button><button class="nut-loi" disabled={gui} onclick={() => chay(() => bang.delete(cu!.id, mo), `Đã xoá ${chu}`)}>Xoá</button></div>
  {:else if cu && !sua}
    <p class="so mb-3 text-center text-3xl font-bold break-words {loai === 'thu' ? 'text-chinh' : 'text-loi'}">{hienTien(cu.so_tien)}</p>
    <dl class="mb-4 space-y-2">{#each [['Loại', cu.nhom || 'Khác'], ['Ghi chú', cu.ghi_chu || 'Không có'], ['Ngày', hienNgay(cu.ngay)], ['Người ghi', cu.expand?.nguoi_tao?.name ?? '']] as [t, v] (t)}{#if v}<div class="flex justify-between gap-4"><dt class="shrink-0 text-mo">{t}</dt><dd class="so text-right font-medium break-words">{v}</dd></div>{/if}{/each}</dl>
    <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-loi" disabled={gui || !mang.coMang} onclick={() => (hoiXoa = true)}>Xoá</button><button type="button" class="nut-chinh" disabled={!mang.coMang} onclick={() => (sua = true)}><Pencil size={20} />Sửa</button></div>
  {:else}
    <form class="space-y-3" onsubmit={(e) => { e.preventDefault(); if (n && ngay) luu() }}>
      <!-- svelte-ignore a11y_autofocus -->
      <div><label class="nhan" for="tc-tien">Số tiền</label><input id="tc-tien" class="o so text-center text-3xl font-bold" inputmode="numeric" autocomplete="off" autofocus bind:value={tien} />{#if n}<p class="so mt-1 text-center {loai === 'thu' ? 'text-chinh' : 'text-loi'}">{hienTien(n)}</p>{/if}</div>
      <div class="flex flex-wrap gap-2">{#each [...new Set([...NHOM[loai], nhom])] as x (x)}<button type="button" class="chip" aria-pressed={nhom === x} onclick={() => (nhom = x)}>{x}</button>{/each}</div>
      <div><label class="nhan" for="tc-ghi">Ghi chú</label><input id="tc-ghi" class="o" maxlength="500" placeholder="VD: tiền điện tháng 12" bind:value={ghiChu} /></div>
      <div><label class="nhan" for="tc-ngay">Ngày</label><ONgay id="tc-ngay" giaTri={ngay} toiDa={homNay()} doi={(v) => (ngay = v)} /></div>
      <div class="grid gap-2 {cu ? 'grid-cols-2' : ''}">{#if cu}<button type="button" class="nut-phu" disabled={gui} onclick={veXem}>Không sửa nữa</button>{/if}<button class="nut-chinh" disabled={!n || !ngay || gui || !mang.coMang || (!!cu && !coDoi)}>{gui ? 'Đang lưu…' : cu ? 'Lưu thay đổi' : 'Lưu'}</button></div>
    </form>
  {/if}
</HopThoai>
