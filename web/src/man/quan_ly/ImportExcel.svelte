<script lang="ts">
  import Download from '@lucide/svelte/icons/download'
  import FileSpreadsheet from '@lucide/svelte/icons/file-spreadsheet'
  import Bang from '../../chung/Bang.svelte'
  import { chuLoi, goi, laLoiMang, taoKhoa } from '../../lib/api'
  import { docExcel, fileMau, type KetQuaDoc } from '../../lib/excel'
  import { hienNgay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { mang } from '../../lib/mang.svelte'
  import { taiFile } from '../../lib/tai_file'
  import { hienSo, hienTien } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  let kq = $state.raw<KetQuaDoc | null>(null), ten = $state(''), khoa = '', gui = $state(false), cho = $state(false)
  async function chon(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
    if (!f) return
    try { await hang.tai().catch(() => {}); kq = docExcel(await f.arrayBuffer(), hang.ds); ten = f.name; khoa = taoKhoa(); cho = false } catch (x: any) { kq = null; toast.loi(x?.message || 'Không đọc được file này') }
  }
  async function luu() {
    gui = true
    try {
      const r = await goi<{ them: number; cap_nhat: number }>('import', { khoa, dong: kq!.dong.map(({ capNhat, canhBao, ...d }) => d) }, 120000)
      kq = null; cho = false; toast.thanhCong(`Đã thêm ${r.them}, cập nhật ${r.cap_nhat} món`); hang.tai().catch(() => {})
    } catch (x) { cho = laLoiMang(x); toast.loi(cho ? 'Mất mạng giữa chừng. Bấm Lưu lại lần nữa, không bị cộng hai lần' : chuLoi(x)) } finally { gui = false }
  }
  const taiMau = () => taiFile(fileMau(), 'mau-nhap-hang.xlsx')
</script>
<div class="space-y-4">
  <div class="the space-y-3 p-4"><p>Tải file mẫu, điền hàng vào rồi chọn file. Hàng trùng mã vạch sẽ được cập nhật và <b>cộng thêm</b> số lượng.</p>
    <div class="flex flex-wrap gap-2"><button class="nut-phu" onclick={taiMau}><Download class="shrink-0" />Tải file mẫu</button>
      {#if !cho}<label class="nut-chinh cursor-pointer"><FileSpreadsheet class="shrink-0" />Chọn file Excel<input type="file" accept=".xlsx,.xls,.csv" class="sr-only" onchange={chon} /></label>{/if}</div></div>
  {#if kq}
    <div class="flex flex-wrap items-center gap-3"><p class="flex-1 basis-60 break-words"><b>{ten}</b>: {kq.dong.filter((d) => !d.capNhat).length} món mới, {kq.dong.filter((d) => d.capNhat).length} món cập nhật{#if kq.loi.length}, <b class="text-loi">{kq.loi.length} dòng lỗi sẽ bỏ qua</b>{/if}</p>
      <button class="nut-chinh" disabled={gui || !kq.dong.length || !mang.coMang} onclick={luu}>{gui ? 'Đang lưu…' : cho ? 'Lưu lại lần nữa' : `Lưu ${kq.dong.length} món`}</button></div>
    {#key kq}
      {#if kq.loi.length}<h2 class="font-bold text-loi">Dòng lỗi</h2><Bang ten="Dòng lỗi" cot={[{ ten: 'Dòng' }, { ten: 'Tên hàng' }, { ten: 'Lỗi' }]} ds={kq.loi} dv="dòng lỗi">{#snippet dong(l)}<tr><td class="so text-mo">{l.dong}</td><td class="font-semibold break-words">{l.ten}</td><td class="break-words text-loi">{l.lyDo}</td></tr>{/snippet}</Bang><h2 class="font-bold">Các món sẽ lưu</h2>{/if}
      <Bang ten="Các món sẽ lưu" cot={['Dòng', 'Tên hàng', 'Mã vạch', 'Giá bán', 'Số lượng', 'Hạn dùng', 'Ghi chú'].map((ten) => ({ ten }))} ds={kq.dong} dv="món" rong="min-w-[46rem]" trong="Không có món nào lưu được">
        {#snippet dong(d)}<tr><td class="so text-mo">{d.dong}</td><td class="font-semibold break-words">{d.ten}</td><td class="so">{d.barcode}</td><td class="so">{hienTien(d.gia_ban)}</td><td class="so">{d.so_luong == null ? '' : '+' + hienSo(d.so_luong)} {d.don_vi}</td><td class="so">{hienNgay(d.han_dung)}</td><td class={d.canhBao ? 'text-canh-bao' : 'text-mo'}>{d.canhBao || (d.capNhat ? 'Cập nhật' : 'Mới')}</td></tr>{/snippet}</Bang>
    {/key}
  {/if}
</div>
