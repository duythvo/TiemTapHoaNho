<script lang="ts">
  import { untrack } from 'svelte'
  import CalendarDays from '@lucide/svelte/icons/calendar-days'
  import { chuHan, conMay, docNgay, hienNgay } from '../lib/han'
  // Gõ tắt 250327 hoặc bấm lịch để chọn.
  let { giaTri = $bindable(''), sai = $bindable(false), nhan = 'Hạn dùng (không bắt buộc)' }: { giaTri?: string; sai?: boolean; nhan?: string } = $props()
  let chu = $state(hienNgay(giaTri)), lich: HTMLInputElement
  const ma = $props.id()
  // Nơi khác đổi hạn (vừa nhập lô mới) thì ô này theo; đang gõ dở thì để yên
  $effect(() => { const g = giaTri; untrack(() => { if (g !== (docNgay(chu) ?? '') && (g || !sai)) chu = hienNgay(g) }) })
  function go() { const d = docNgay(chu); sai = !!chu.trim() && !d; giaTri = d ?? '' }
</script>
<div>
  <label class="nhan" for={ma}>{nhan}</label>
  <div class="relative flex gap-2">
    <input id={ma} class="o so flex-1" inputmode="numeric" placeholder="VD: 250327" autocomplete="off" bind:value={chu} oninput={go} onblur={() => { if (giaTri) chu = hienNgay(giaTri) }} />
    <button type="button" class="nut-phu px-3" aria-label="Chọn trên lịch" onclick={() => { try { lich.showPicker() } catch { lich.focus() } }}><CalendarDays /></button>
    <input bind:this={lich} type="date" tabindex="-1" aria-hidden="true" class="pointer-events-none absolute right-0 bottom-0 size-px opacity-0" value={giaTri} onchange={(e) => { giaTri = e.currentTarget.value; chu = hienNgay(giaTri); sai = false }} />
  </div>
  {#if sai}<p class="mt-1 text-base text-loi">Gõ ngày tháng năm, ví dụ 250327 là 25/03/2027</p>
  {:else if giaTri}<p class="mt-1 text-base {conMay(giaTri) <= 30 ? 'text-canh-bao' : 'text-mo'}">{hienNgay(giaTri)} · {chuHan(conMay(giaTri))}</p>{/if}
</div>
