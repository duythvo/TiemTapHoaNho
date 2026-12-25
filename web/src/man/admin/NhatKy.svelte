<script lang="ts">
  import { untrack } from 'svelte'
  import Bang from '../../chung/Bang.svelte'
  import ChonNgay from '../../chung/ChonNgay.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { chuViec, layAdmin, LOAI, lucNao, MAU_LOAI, NHOM_LOAI, type TaiKhoan, type Viec } from '../../lib/admin'
  import { chuLoi, laLoiMang } from '../../lib/api'
  import { di } from '../../lib/duong.svelte'
  import { congNgay, homNay } from '../../lib/han'
  import { coDong } from '../../lib/trang'
  let { tk, ten }: { tk: TaiKhoan[]; ten: (id: string) => string } = $props()
  let tu = $state(congNgay(homNay(), -6)), den = $state(homNay()), loai = $state(''), nguoi = $state(''), trang = $state(1), moi = $state(coDong()), kq = $state.raw<{ ds: Viec[]; tong: number } | null>(null), loi = $state(''), dang = $state(false), luot = 0
  async function tai() {
    const l = ++luot; loi = ''; dang = true
    try { const r = await layAdmin<NonNullable<typeof kq>>('nhat-ky', { tu, den, loai, nguoi, trang, moi }); if (l === luot) kq = r } catch (e) { if (l === luot) loi = laLoiMang(e) ? 'Cần có mạng để xem nhật ký' : chuLoi(e) } finally { if (l === luot) dang = false }
  }
  $effect(() => { void [tu, den, loai, nguoi, trang, moi]; untrack(tai) })
</script>
<div class="space-y-4">
  <div class="grid items-end gap-3 md:grid-cols-[minmax(0,26rem)_14rem]"><ChonNgay bind:tu={() => tu, (v) => { tu = v; trang = 1 }} bind:den={() => den, (v) => { den = v; trang = 1 }} />
    <div><label class="nhan" for="nk-ai">Người làm</label><select id="nk-ai" class="o" value={nguoi} onchange={(e) => { nguoi = e.currentTarget.value; trang = 1 }}><option value="">Mọi người</option>{#each tk as x (x.id)}<option value={x.id}>{x.name}</option>{/each}</select></div></div>
  <div class="flex flex-wrap gap-2">{#each NHOM_LOAI as [id, t] (id)}<button class="chip" aria-pressed={loai === id} onclick={() => { loai = id; trang = 1 }}>{t}</button>{/each}</div>
  {#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
  {:else if !kq}<Skeleton dong={6} />
  {:else}<Bang ten="Nhật ký" cot={[{ ten: 'Lúc' }, { ten: 'Ai' }, { ten: 'Loại' }, { ten: 'Việc' }]} ds={kq.ds} tong={kq.tong} bind:trang bind:moi {dang} dv="việc" rong="min-w-[44rem]" trong="Không có việc nào khớp">
    {#snippet dong(v)}<tr class="align-top"><td class="so whitespace-nowrap text-mo">{lucNao(v.luc)}</td><td class="font-medium whitespace-nowrap">{ten(v.nguoi)}</td><td><span class="nhan-mau {MAU_LOAI(v.loai)}">{LOAI[v.loai] ?? v.loai}</span></td><td class="w-full break-words">{#if v.lien}<button class="text-left font-medium break-words text-chinh" onclick={() => di(v.lien)}>{chuViec(v)}</button>{:else}{chuViec(v)}{/if}</td></tr>{/snippet}</Bang>{/if}
</div>
