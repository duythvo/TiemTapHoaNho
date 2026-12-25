<script lang="ts">
  import CircleCheck from '@lucide/svelte/icons/circle-check'
  import Clock from '@lucide/svelte/icons/clock'
  import Database from '@lucide/svelte/icons/database'
  import DatabaseBackup from '@lucide/svelte/icons/database-backup'
  import Image from '@lucide/svelte/icons/image'
  import RefreshCw from '@lucide/svelte/icons/refresh-cw'
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert'
  import Bang from '../../chung/Bang.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { hienCo, layAdmin, lucNao, type HeThong } from '../../lib/admin'
  import { chuLoi, laLoiMang } from '../../lib/api'
  import { hienSo } from '../../lib/tien'
  let h = $state.raw<HeThong | null>(null), loi = $state('')
  async function tai() { loi = ''; try { h = await layAdmin('he-thong') } catch (e) { loi = laLoiMang(e) ? 'Không nối được máy chủ' : chuLoi(e) } }
  tai()
  const lau = $derived.by(() => { if (!h?.bat_dau) return ''; const p = Math.max(0, Math.floor((Date.parse(h.bay_gio) - Date.parse(h.bat_dau)) / 60000)), g = Math.floor(p / 60); return g >= 24 ? `${Math.floor(g / 24)} ngày ${g % 24} giờ` : g ? `${g} giờ ${p % 60} phút` : `${p} phút` })
</script>
{#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
{:else if !h}<Skeleton dong={4} />
{:else}
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3"><p class="the-mau flex flex-1 items-center gap-2 px-4 py-2.5 font-semibold text-(--md) {h.lanh ? 'm-ban' : 'm-loi'}">{#if h.lanh}<CircleCheck size={20} class="shrink-0" />File dữ liệu nguyên vẹn{:else}<TriangleAlert size={20} class="shrink-0" />File dữ liệu có dấu hiệu hỏng. Đừng xoá bản sao lưu nào.{/if}</p><button class="nut-phu min-h-10" onclick={tai}><RefreshCw size={18} />Kiểm tra lại</button></div>
    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">{#each [[Clock, 'm-don', 'Máy chủ đã chạy', lau || 'Không rõ', h.bat_dau ? `Từ ${lucNao(h.bat_dau)}` : ''], [Database, 'm-lai', 'Dữ liệu', hienCo(h.co_du_lieu), ''], [Image, 'm-hang', 'Ảnh sản phẩm', hienCo(h.co_anh), ''], [DatabaseBackup, h.sao_luu.ds[0] ? 'm-ban' : 'm-canh', 'Sao lưu gần nhất', h.sao_luu.ds[0] ? lucNao(h.sao_luu.ds[0].luc) : 'Chưa có', `${h.sao_luu.ds.length} bản`]] as const as [Icon, mau, t, v, p] (t)}<div class="the-mau p-4 {mau}"><div class="flex items-start justify-between gap-2"><p class="font-medium text-(--md)">{t}</p><span class="o-icon size-9"><Icon size={18} /></span></div><p class="so mt-1 text-xl font-bold break-words">{v}</p>{#if p}<p class="so mt-1 text-sm text-mo">{p}</p>{/if}</div>{/each}</div>
    <div class="grid items-start gap-4 xl:grid-cols-3">
      <section class="space-y-3"><h2 class="text-lg font-bold">Số dòng dữ liệu</h2><Bang ten="Số dòng dữ liệu" cot={[{ ten: 'Loại' }, { ten: 'Số dòng', phai: true }]} ds={h.bang} phan={false}>{#snippet dong(b)}<tr><td>{b.ten}</td><td class="so text-right font-semibold">{hienSo(b.so)}</td></tr>{/snippet}</Bang></section>
      <section class="space-y-3 xl:col-span-2 {h.loi.length ? 'm-loi' : ''}"><h2 class="text-lg font-bold">Lỗi máy chủ trong 7 ngày</h2><Bang ten="Lỗi máy chủ" cot={[{ ten: 'Lúc' }, { ten: 'Việc' }, { ten: 'Lỗi' }]} ds={h.loi} dv="lỗi" rong={h.loi.length ? 'min-w-[44rem]' : ''} trong="Không có lỗi nào">{#snippet dong(x)}<tr class="align-top"><td class="so whitespace-nowrap">{lucNao(x.luc)}</td><td class="break-all text-mo">{x.viec}</td><td class="w-1/2 break-words">{x.mo_ta}</td></tr>{/snippet}</Bang>{#if h.loi.length && h.loi[0].tong > h.loi.length}<p class="so text-mo">Có {hienSo(h.loi[0].tong)} lỗi, bảng chỉ giữ {h.loi.length} lỗi mới nhất.</p>{/if}</section>
    </div>
  </div>
{/if}
