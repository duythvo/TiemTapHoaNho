<script lang="ts">
  import { mocGia } from '../lib/loc_them'
  import { docTien, hienSo, hienTien } from '../lib/tien'
  // Kéo cho nhanh, gõ cho đúng. Hai đầu nhảy theo mốc giá; đầu phải ở cuối là không giới hạn.
  let { tu = $bindable(), den = $bindable(), lonNhat }: { tu: string; den: string; lonNhat: number } = $props()
  const moc = $derived(mocGia(lonNhat)), cuoi = $derived(moc.length - 1), a = $derived(docTien(tu) ?? 0), b = $derived(docTien(den))
  const viA = $derived(moc.findLastIndex((m) => m <= a)), viB = $derived.by(() => { const i = b === null ? -1 : moc.findIndex((m) => m >= b); return i < 0 ? cuoi : i })
  const trai = $derived(Math.min(viA, viB)), phai = $derived(Math.max(viA, viB))
  const keoA = (e: Event & { currentTarget: HTMLInputElement }) => { const v = Math.max(0, Math.min(+e.currentTarget.value, viB - 1)); e.currentTarget.value = String(v); tu = v ? hienSo(moc[v]) : '' }
  const keoB = (e: Event & { currentTarget: HTMLInputElement }) => { const v = Math.min(cuoi, Math.max(+e.currentTarget.value, viA + 1)); e.currentTarget.value = String(v); den = v < cuoi ? hienSo(moc[v]) : '' }
  // Gõ xong thì thêm dấu chấm. Gõ ngược vẫn lọc đúng (taoLoc tự hiểu), không đổi chỗ kẻo rối lúc đang gõ dở ô kia
  function gon() {
    const x = docTien(tu), y = docTien(den)
    tu = x ? hienSo(x) : ''; den = y === null ? '' : hienSo(y)
  }
</script>
<div role="group" aria-label="Giá bán"><p class="nhan">Giá bán</p>
  <div class="keo-gia relative h-11">
    <div class="absolute inset-x-3.5 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-vien"><div class="absolute inset-y-0 rounded-full bg-chinh" style:left="{(trai / cuoi) * 100}%" style:right="{100 - (phai / cuoi) * 100}%"></div></div>
    <input type="range" min="0" max={cuoi} step="1" value={viA} oninput={keoA} class={viA === cuoi ? 'z-10' : ''} aria-label="Kéo giá thấp nhất" aria-valuetext={a ? hienTien(a) : 'Không giới hạn'} />
    <input type="range" min="0" max={cuoi} step="1" value={viB} oninput={keoB} aria-label="Kéo giá cao nhất" aria-valuetext={b === null ? 'Không giới hạn' : hienTien(b)} />
  </div>
  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
    <input class="o so text-center" inputmode="numeric" autocomplete="off" placeholder="Thấp nhất" aria-label="Giá bán từ" bind:value={tu} onchange={gon} /><span class="text-mo">đến</span>
    <input class="o so text-center" inputmode="numeric" autocomplete="off" placeholder="Cao nhất" aria-label="Giá bán đến" bind:value={den} onchange={gon} /></div></div>
