<script lang="ts">
  import Download from '@lucide/svelte/icons/download'
  import FileSpreadsheet from '@lucide/svelte/icons/file-spreadsheet'
  import { chuLoi, goi, laLoiMang, taoKhoa } from '../../lib/api'
  import { docExcel, fileMau, type KetQuaDoc } from '../../lib/excel'
  import { hienNgay } from '../../lib/han'
  import { hang } from '../../lib/hang.svelte'
  import { mang } from '../../lib/mang.svelte'
  import { hienSo, hienTien } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  let kq = $state.raw<KetQuaDoc | null>(null), ten = $state(''), khoa = '', gui = $state(false), cho = $state(false), xem = $state(50)
  async function chon(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
    if (!f) return
    try { await hang.tai().catch(() => {}); kq = docExcel(await f.arrayBuffer(), hang.ds); ten = f.name; khoa = taoKhoa(); cho = false; xem = 50 } catch (x: any) { kq = null; toast.loi(x?.message || 'Không đọc được file này') }
  }
  async function luu() {
    gui = true
    try {
      const r = await goi<{ them: number; cap_nhat: number }>('import', { khoa, dong: kq!.dong.map(({ capNhat, canhBao, ...d }) => d) }, 120000)
      kq = null; cho = false; toast.thanhCong(`Đã thêm ${r.them}, cập nhật ${r.cap_nhat} món`); hang.tai().catch(() => {})
    } catch (x) { cho = laLoiMang(x); toast.loi(cho ? 'Mất mạng giữa chừng. Bấm Lưu lại lần nữa, không bị cộng hai lần' : chuLoi(x)) } finally { gui = false }
  }
  function taiMau() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([fileMau()])); a.download = 'mau-nhap-hang.xlsx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
</script>
<div class="space-y-4">
  <div class="the space-y-3 p-4"><p>Tải file mẫu, điền hàng vào rồi chọn file. Hàng trùng mã vạch sẽ được cập nhật và <b>cộng thêm</b> số lượng.</p>
    <div class="flex flex-wrap gap-2"><button class="nut-phu" onclick={taiMau}><Download class="shrink-0" />Tải file mẫu</button>
      {#if !cho}<label class="nut-chinh cursor-pointer"><FileSpreadsheet class="shrink-0" />Chọn file Excel<input type="file" accept=".xlsx,.xls,.csv" class="sr-only" onchange={chon} /></label>{/if}</div></div>
  {#if kq}
    <div class="flex flex-wrap items-center gap-3"><p class="flex-1 basis-60 break-words"><b>{ten}</b>: {kq.dong.filter((d) => !d.capNhat).length} món mới, {kq.dong.filter((d) => d.capNhat).length} món cập nhật{#if kq.loi.length}, <b class="text-loi">{kq.loi.length} dòng lỗi sẽ bỏ qua</b>{/if}</p>
      <button class="nut-chinh" disabled={gui || !kq.dong.length || !mang.coMang} onclick={luu}>{gui ? 'Đang lưu…' : cho ? 'Lưu lại lần nữa' : `Lưu ${kq.dong.length} món`}</button></div>
    {#if kq.loi.length}<div class="rounded-2xl border border-loi bg-loi-nen p-4 text-loi"><h2 class="mb-2 font-bold">Dòng lỗi</h2><ul class="space-y-1">{#each kq.loi.slice(0, 100) as l (l.dong)}<li class="break-words">Dòng {l.dong} · {l.ten}: {l.lyDo}</li>{/each}</ul></div>{/if}
    <div class="the overflow-x-auto"><table class="w-full min-w-[46rem] text-left text-base"><thead class="border-b border-vien bg-stone-50 text-mo"><tr>{#each ['Dòng', 'Tên hàng', 'Mã vạch', 'Giá bán', 'Số lượng', 'Hạn dùng', 'Ghi chú'] as t (t)}<th class="p-3 font-semibold">{t}</th>{/each}</tr></thead>
      <tbody class="divide-y divide-vien">{#each kq.dong.slice(0, xem) as d (d.dong)}<tr><td class="p-3 text-mo">{d.dong}</td><td class="p-3 font-semibold break-words">{d.ten}</td><td class="so p-3">{d.barcode}</td><td class="so p-3">{hienTien(d.gia_ban)}</td><td class="so p-3">{d.so_luong == null ? '' : '+' + hienSo(d.so_luong)} {d.don_vi}</td><td class="so p-3">{hienNgay(d.han_dung)}</td><td class="p-3 {d.canhBao ? 'text-canh-bao' : 'text-mo'}">{d.canhBao || (d.capNhat ? 'Cập nhật' : 'Mới')}</td></tr>{/each}</tbody></table></div>
    {#if xem < kq.dong.length}<button class="nut-phu w-full" onclick={() => (xem += 200)}>Xem thêm</button>{/if}
  {/if}
</div>
