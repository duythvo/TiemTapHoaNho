<script lang="ts">
  import { docNgay, homNay } from '../lib/han'
  // moiNgay: chọn được cả ngày sắp tới (hạn dùng)
  let { tu = $bindable(), den = $bindable(), moiNgay = false }: { tu: string; den: string; moiNgay?: boolean } = $props()
  // Chọn ngược thì kéo đầu kia theo, không bao giờ ra khoảng sai
  const doiTu = (v: string) => { if (!docNgay(v)) return; tu = v; if (den < v) den = v }
  const doiDen = (v: string) => { if (!docNgay(v)) return; den = v; if (tu > v) tu = v }
  const id = $props.id()
</script>
<div class="grid w-full grid-cols-2 gap-2">
  <div><label class="nhan" for="{id}t">Từ ngày</label><input id="{id}t" type="date" class="o px-2" max={moiNgay ? undefined : homNay()} value={tu} onchange={(e) => { doiTu(e.currentTarget.value); e.currentTarget.value = tu }} /></div>
  <div><label class="nhan" for="{id}d">Đến ngày</label><input id="{id}d" type="date" class="o px-2" max={moiNgay ? undefined : homNay()} value={den} onchange={(e) => { doiDen(e.currentTarget.value); e.currentTarget.value = den }} /></div>
</div>
