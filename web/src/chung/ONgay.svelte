<script lang="ts">
  import CalendarDays from '@lucide/svelte/icons/calendar-days'
  import { docNgay, hienNgay } from '../lib/han'
  // iPhone tự nới ô ngày theo chữ ("ngày 25 thg 12, 2026") nên tràn sang ô bên cạnh.
  // Ở đây tự vẽ ô và chữ, ô ngày thật nằm trong suốt phía trên để bấm là mở lịch của máy.
  let { id, giaTri, toiDa, doi }: { id: string; giaTri: string; toiDa?: string; doi: (v: string) => void } = $props()
  const mo = (e: MouseEvent & { currentTarget: HTMLInputElement }) => { if (matchMedia('(pointer: fine)').matches) try { e.currentTarget.showPicker() } catch { /* trình duyệt cũ: gõ phím vẫn được */ } }
</script>
<div class="o @container relative flex items-center justify-between gap-1 overflow-hidden px-2.5 has-focus-visible:border-chinh has-focus-visible:ring-2 has-focus-visible:ring-chinh">
  <span class="so o-ngay truncate" aria-hidden="true">{hienNgay(giaTri)}</span><CalendarDays size={18} class="hidden shrink-0 text-mo @min-[7rem]:block" />
  <input {id} type="date" class="absolute inset-0 m-0 size-full max-w-full cursor-pointer appearance-none border-0 p-0 opacity-0" max={toiDa} value={giaTri} onclick={mo} onchange={(e) => { const v = e.currentTarget.value; if (docNgay(v)) doi(v); e.currentTarget.value = giaTri }} />
</div>
