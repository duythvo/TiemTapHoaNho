<script lang="ts">
  import CircleCheck from '@lucide/svelte/icons/circle-check'
  import RefreshCw from '@lucide/svelte/icons/refresh-cw'
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert'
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
    <div class="flex flex-wrap items-center gap-3"><p class="flex flex-1 items-center gap-2 font-semibold {h.lanh ? 'text-chinh' : 'text-loi'}">{#if h.lanh}<CircleCheck size={20} class="shrink-0" />File dữ liệu nguyên vẹn{:else}<TriangleAlert size={20} class="shrink-0" />File dữ liệu có dấu hiệu hỏng. Đừng xoá bản sao lưu nào.{/if}</p><button class="nut-phu min-h-10" onclick={tai}><RefreshCw size={18} />Kiểm tra lại</button></div>
    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">{#each [['Máy chủ đã chạy', lau || 'Không rõ', h.bat_dau ? `Từ ${lucNao(h.bat_dau)}` : ''], ['Dữ liệu', hienCo(h.co_du_lieu), ''], ['Ảnh sản phẩm', hienCo(h.co_anh), ''], ['Sao lưu gần nhất', h.sao_luu.ds[0] ? lucNao(h.sao_luu.ds[0].luc) : 'Chưa có', `${h.sao_luu.ds.length} bản`]] as [t, v, p] (t)}<div class="the p-4"><p class="text-mo">{t}</p><p class="so mt-1 text-xl font-bold break-words">{v}</p>{#if p}<p class="so mt-1 text-sm text-mo">{p}</p>{/if}</div>{/each}</div>
    <div class="grid items-start gap-4 xl:grid-cols-3">
      <section class="the p-4"><h2 class="mb-2 text-lg font-bold">Số dòng dữ liệu</h2><dl class="divide-y divide-vien">{#each h.bang as b (b.ten)}<div class="flex justify-between gap-3 py-2"><dt>{b.ten}</dt><dd class="so font-semibold">{hienSo(b.so)}</dd></div>{/each}</dl></section>
      <section class="the p-4 xl:col-span-2"><h2 class="mb-2 text-lg font-bold">Lỗi máy chủ trong 7 ngày{h.loi.length ? ` (${h.loi[0].tong})` : ''}</h2><ul class="divide-y divide-vien">{#each h.loi as x, i (i)}<li class="py-2"><p class="break-words">{x.mo_ta}</p><p class="so text-sm break-all text-mo">{lucNao(x.luc)} · {x.viec}</p></li>{:else}<li class="flex items-center gap-2 py-3"><CircleCheck size={18} class="shrink-0 text-chinh" />Không có lỗi nào</li>{/each}</ul></section>
    </div>
  </div>
{/if}
