<script lang="ts">
  import { tienGon, vach } from '../../lib/admin'
  import { hienSo, hienTien } from '../../lib/tien'
  // Cột tiền theo ngày, giờ hoặc tháng. Rê chuột hay chạm vào cột nào thì hiện số của cột đó.
  let { ds, ten }: { ds: { nhan: string; day: string; tien: number; so_don: number }[]; ten: string } = $props()
  const truc = $derived(vach(Math.max(0, ...ds.map((d) => d.tien)))), dinh = $derived(truc.at(-1) || 1), thua = $derived(Math.ceil(ds.length / 12))
  let xem = $state<number | null>(null)
</script>
<div class="relative h-56 pl-14">
  {#each truc as t (t)}<div class="absolute right-0 left-14 border-t border-vien" style:bottom="{1.5 + (t / dinh) * 11.5}rem"><span class="so absolute right-full -translate-y-1/2 pr-2 text-xs whitespace-nowrap text-mo">{tienGon(t)}</span></div>{/each}
  <div class="relative flex h-full gap-0.5" role="group" aria-label={ten} onpointerleave={() => (xem = null)}>
    {#each ds as d, i (d.day)}<div class="relative flex h-full flex-1 flex-col justify-end" role="img" aria-label="{d.day}: {hienTien(d.tien)}, {d.so_don} đơn" onpointerenter={() => (xem = i)} onpointerdown={() => (xem = i)}>
      <div class="mx-auto w-full max-w-6 rounded-t" style:background="var({xem === i ? '--md' : '--m'})" style:height="{(d.tien / dinh) * 11.5}rem"></div>
      <span class="so h-6 text-center text-xs leading-6 whitespace-nowrap text-mo">{i % thua === 0 ? d.nhan : ''}</span>
      {#if xem === i}<div class="so pointer-events-none absolute top-0 z-10 rounded-lg border border-vien bg-white px-3 py-2 text-sm whitespace-nowrap shadow-md {i < ds.length / 2 ? 'left-full' : 'right-full'}"><p class="text-mo">{d.day}</p><p class="font-bold">{hienTien(d.tien)}</p><p class="text-mo">{hienSo(d.so_don)} đơn</p></div>{/if}</div>{/each}
  </div>
</div>
<details class="mt-2"><summary class="cursor-pointer text-sm text-mo">Xem dạng bảng</summary><div class="cuon mt-2 max-h-60"><table class="so w-full text-sm"><tbody class="divide-y divide-vien">{#each ds.filter((d) => d.so_don) as d (d.day)}<tr><td class="py-1.5">{d.day}</td><td class="py-1.5 text-right">{hienSo(d.so_don)} đơn</td><td class="py-1.5 text-right font-semibold">{hienTien(d.tien)}</td></tr>{:else}<tr><td class="py-2 text-mo">Chưa có đơn nào</td></tr>{/each}</tbody></table></div></details>
