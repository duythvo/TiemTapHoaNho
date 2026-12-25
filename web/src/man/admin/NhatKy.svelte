<script lang="ts">
  import { untrack } from 'svelte'
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import ChonNgay from '../../chung/ChonNgay.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { chuViec, layAdmin, LOAI, lucNao, NHOM_LOAI, type TaiKhoan, type Viec } from '../../lib/admin'
  import { chuLoi, laLoiMang } from '../../lib/api'
  import { di } from '../../lib/duong.svelte'
  import { congNgay, homNay } from '../../lib/han'
  import { hienSo } from '../../lib/tien'
  let { tk, ten }: { tk: TaiKhoan[]; ten: (id: string) => string } = $props()
  let tu = $state(congNgay(homNay(), -6)), den = $state(homNay()), loai = $state(''), nguoi = $state(''), trang = $state(1), kq = $state.raw<{ ds: Viec[]; tong: number; moi_trang: number } | null>(null), loi = $state(''), luot = 0
  async function tai() {
    const l = ++luot; loi = ''
    try { const r = await layAdmin<NonNullable<typeof kq>>('nhat-ky', { tu, den, loai, nguoi, trang }); if (l === luot) kq = r } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem nhật ký' : chuLoi(e) }
  }
  $effect(() => { void [tu, den, loai, nguoi, trang]; untrack(tai) })
  const soTrang = $derived(Math.max(1, Math.ceil((kq?.tong ?? 0) / (kq?.moi_trang ?? 50))))
</script>
<div class="space-y-4">
  <div class="grid items-end gap-3 md:grid-cols-[minmax(0,26rem)_14rem]"><ChonNgay bind:tu={() => tu, (v) => { tu = v; trang = 1 }} bind:den={() => den, (v) => { den = v; trang = 1 }} />
    <div><label class="nhan" for="nk-ai">Người làm</label><select id="nk-ai" class="o" value={nguoi} onchange={(e) => { nguoi = e.currentTarget.value; trang = 1 }}><option value="">Mọi người</option>{#each tk as x (x.id)}<option value={x.id}>{x.name}</option>{/each}</select></div></div>
  <div class="flex flex-wrap gap-2">{#each NHOM_LOAI as [id, t] (id)}<button class="chip" aria-pressed={loai === id} onclick={() => { loai = id; trang = 1 }}>{t}</button>{/each}</div>
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
  {:else if !kq}<Skeleton dong={6} />
  {:else}
    <div class="the overflow-x-auto"><table class="w-full"><thead class="border-b border-vien text-left text-mo"><tr><th class="p-3 font-medium">Lúc</th><th class="p-3 font-medium">Ai</th><th class="p-3 font-medium">Việc</th></tr></thead>
      <tbody class="divide-y divide-vien">{#each kq.ds as v, i (i)}<tr class="align-top hover:bg-chinh-nhat/40"><td class="so p-3 text-mo sm:whitespace-nowrap">{lucNao(v.luc)}</td><td class="p-3 font-medium sm:whitespace-nowrap">{ten(v.nguoi)}</td><td class="w-full p-3 break-words"><span class="mr-1 text-mo">{LOAI[v.loai] ?? v.loai}</span> {#if v.lien}<button class="text-left font-medium break-words text-chinh" onclick={() => di(v.lien)}>{chuViec(v)}</button>{:else}{chuViec(v)}{/if}</td></tr>{:else}<tr><td colspan="3" class="p-8 text-center text-mo">Không có việc nào khớp</td></tr>{/each}</tbody></table></div>
    <div class="flex items-center justify-between gap-3"><span class="so text-mo">{hienSo(kq.tong)} việc</span><div class="flex items-center gap-1"><button class="nut-tron" disabled={trang <= 1} onclick={() => trang--} aria-label="Trang trước"><ChevronLeft /></button><span class="so">Trang {trang}/{soTrang}</span><button class="nut-tron" disabled={trang >= soTrang} onclick={() => trang++} aria-label="Trang sau"><ChevronRight /></button></div></div>
  {/if}
</div>
